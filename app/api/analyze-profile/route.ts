import { NextRequest, NextResponse } from "next/server";
import { PRESET_PROFILES } from "@/lib/presets";
import { analyzeProfileImages } from "@/lib/gemini";
import { ProfilePlatform } from "@/types";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { images, platform = "Auto", presetId, customApiKey } = body;

    // 1. Preset Profile Request
    if (presetId) {
      const preset = PRESET_PROFILES.find((p) => p.id === presetId);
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

    const imageList: { base64Data: string; mimeType: string }[] = [];
    if (Array.isArray(images) && images.length > 0) {
      imageList.push(...images);
    }

    if (imageList.length === 0) {
      return NextResponse.json(
        { success: false, error: "Bitte lade mindestens einen Profil-Screenshot hoch." },
        { status: 400 }
      );
    }

    // 3. Live Vision Analysis with Gemini
    try {
      const result = await analyzeProfileImages(
        imageList,
        platform as ProfilePlatform,
        apiKey
      );
      return NextResponse.json({ success: true, data: result });
    } catch (aiErr: unknown) {
      const msg = aiErr instanceof Error ? aiErr.message : "Fehler bei der Profilanalyse.";
      if (msg.includes("Kein lesbar") || msg.includes("Profil")) {
        return NextResponse.json(
          { success: false, error: "Kein lesbares Social- oder Dating-Profil erkannt. Bitte deutlichere Screenshots hochladen." },
          { status: 400 }
        );
      }
      return NextResponse.json({ success: false, error: msg }, { status: 500 });
    }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Interner Serverfehler";
    console.error("API Analyze Profile error:", error);
    return NextResponse.json(
      { success: false, error: "Fehler bei der Profilanalyse: " + message },
      { status: 500 }
    );
  }
}
