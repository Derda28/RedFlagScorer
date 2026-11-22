import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { SmartReply } from "@/types";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      verdict,
      advice,
      redFlags,
      partnerName = "Gegenüber",
      userName = "Du",
      relationshipType = "dating",
      category = "all",
      customApiKey,
    } = body;

    const apiKey =
      customApiKey ||
      req.headers.get("x-gemini-key") ||
      process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        {
          success: false,
          error: "Kein GEMINI_API_KEY vorhanden. Bitte in den Einstellungen hinterlegen.",
        },
        { status: 400 }
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      generationConfig: {
        temperature: 0.9,
        responseMimeType: "application/json",
      },
    });

    const prompt = `Du bist der weltbeste Ghostwriter und Wingman für Text-Nachrichten (WhatsApp, Instagram DM, Tinder, iMessage).
Der Benutzer benötigt die PERFEKTE Antwort auf den Chat mit "${partnerName}".

BISHERIGE ANALYSE-ERGEBNISSE DER KI:
- Beziehungsstatus: "${relationshipType}"
- Befund/Urteil der KI: "${verdict || "Einseitige Dynamik mit mangelndem Respekt."}"
- Bisheriger KI-Tipp: "${advice || "Setze klare Grenzen und spiegele das Desinteresse."}"
- Haupt-Red-Flags: ${(redFlags || []).slice(0, 3).join(", ") || "Verspätete Antworten, Dry-Texting"}

DEINE AUFGABE:
Formuliere 4 maßgeschneiderte, sofort absendbare Antworten für "${userName}", um auf "${partnerName}" zu reagieren.
Jede Antwort MUSS auf den Punkt formuliert sein, authentisch klingen (kein Beamtendeutsch, keine gekünstelten Floskeln) und direkt kopierbar sein.

GIB EIN STRIKTES JSON-ARRAY ZURÜCK:
[
  {
    "id": "reply_savage_gen",
    "category": "savage",
    "label": "🔥 Schlagfertig / Savage",
    "replyText": "Trockener, extrem souveräner Konter zum sofortigen Abschicken",
    "strategyReason": "Warum das psychologisch die Oberhand sichert"
  },
  {
    "id": "reply_mirror_gen",
    "category": "mirror",
    "label": "❄️ Low-Effort Mirror",
    "replyText": "Genauso minimal/kalt wie der Partner (z. B. 'k', 'alles klar', 'passt')",
    "strategyReason": "Neutralisiert das Machtgefälle sofort"
  },
  {
    "id": "reply_direct_gen",
    "category": "direct",
    "label": "🕊️ Direkt & Reif",
    "replyText": "Reife Ansage ohne Spielchen und ohne Drama",
    "strategyReason": "Beendet Zeitverschwendung auf Augenhöhe"
  },
  {
    "id": "reply_humor_gen",
    "category": "humor",
    "label": "😏 Humorvoller Konter",
    "replyText": "Sarkastische oder charmant-freche Entschärfung",
    "strategyReason": "Nimmt dem Chat die Ernsthaftigkeit"
  }
]`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    const cleanText = responseText.replace(/```json/gi, "").replace(/```/gi, "").trim();
    const parsedReplies: SmartReply[] = JSON.parse(cleanText);

    return NextResponse.json({
      success: true,
      replies: parsedReplies,
    });
  } catch (error: unknown) {
    console.error("Fehler bei Reply-Generierung:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Fehler beim Generieren der Antworten.",
      },
      { status: 500 }
    );
  }
}
