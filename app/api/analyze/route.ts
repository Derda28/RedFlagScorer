import { NextRequest, NextResponse } from "next/server";
import { PRESET_CHATS } from "@/lib/presets";
import { analyzeChatImages, analyzeChatText } from "@/lib/gemini";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      images,
      imageBase64,
      mimeType,
      chatText,
      metricsContext,
      presetId,
      customApiKey,
      persona,
    } = body;

    // 1. Preset Request (allows testing predefined scenarios instantly)
    if (presetId) {
      const preset = PRESET_CHATS.find((p) => p.id === presetId);
      if (preset) {
        await new Promise((resolve) => setTimeout(resolve, 800));
        return NextResponse.json({
          success: true,
          data: preset.mockResult,
          isPreset: true,
        });
      }
    }

    // 2. Validate API Key
    const apiKey =
      customApiKey ||
      req.headers.get("x-gemini-key") ||
      process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Bitte GEMINI_API_KEY in .env.local eintragen (oder oben rechts im Menü über das Schlüssel-Icon eingeben).",
          missingKey: true,
        },
        { status: 401 }
      );
    }

    // 3. Normalize image list
    const imageList: { base64Data: string; mimeType: string }[] = [];
    if (Array.isArray(images) && images.length > 0) {
      imageList.push(...images);
    } else if (imageBase64) {
      imageList.push({ base64Data: imageBase64, mimeType: mimeType || "image/png" });
    }

    // 4. Execute Real AI Analysis
    if (imageList.length > 0) {
      try {
        const result = await analyzeChatImages(imageList, apiKey, persona);
        return NextResponse.json({ success: true, data: result });
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Fehler bei der Bildanalyse.";
        if (msg.includes("Kein lesbar") || msg.includes("Screenshots")) {
          return NextResponse.json(
            { success: false, error: "Kein lesbarer Chatverlauf erkannt. Bitte deutlichere Screenshots hochladen." },
            { status: 400 }
          );
        }
        return NextResponse.json({ success: false, error: msg }, { status: 500 });
      }
    } else if (chatText && chatText.trim().length > 0) {
      try {
        const result = await analyzeChatText(chatText, metricsContext, apiKey, persona);
        return NextResponse.json({ success: true, data: result });
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Fehler bei der Textanalyse.";
        return NextResponse.json({ success: false, error: msg }, { status: 500 });
      }
    } else {
      return NextResponse.json(
        { success: false, error: "Weder Screenshot noch Text übermittelt." },
        { status: 400 }
      );
    }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Interner Serverfehler";
    console.error("API Analyze error:", error);
    return NextResponse.json(
      { success: false, error: "Fehler bei der Analyse: " + message },
      { status: 500 }
    );
  }
}
