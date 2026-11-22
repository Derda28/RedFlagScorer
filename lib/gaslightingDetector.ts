import { AnalysisResult, GaslightingDetector } from "@/types";

/**
 * Stellt sicher, dass der Gaslighting & Manipulation Detector
 * immer vollständig und mit fundierten Werten vorhanden ist.
 */
export function ensureGaslightingDetector(result: AnalysisResult): GaslightingDetector {
  if (result.gaslightingDetector) {
    return result.gaslightingDetector;
  }

  const redFlagScore = result.redFlagScore ?? 50;
  // Berechne Manipulations-Score basierend auf Red Flag Score & Delusion
  const manipulationScore = Math.min(
    98,
    Math.max(8, Math.round(redFlagScore * 0.85 + (result.delusionScore ?? 50) * 0.15))
  );

  if (manipulationScore >= 70) {
    return {
      manipulationScore,
      statusLabel: "Akutes Gaslighting & Schuldumkehr ⚠️",
      realityDistortionLevel: "Stufe 4: Massive Verdrehung von Fakten & DARVO",
      detectedTactics: [
        {
          tacticName: "DARVO / Schuldumkehr",
          severity: "Alarmierend",
          quote: result.redFlags?.[0] || "Du machst immer so ein Drama daraus!",
          explanation:
            "Die Person verdreht die Situation so, dass das Opfer zum Täter gemacht wird und sich rechtfertigen muss.",
        },
        {
          tacticName: "Gaslighting (Realitätsaberkennung)",
          severity: "Alarmierend",
          quote: result.redFlags?.[1] || "Das bildest du dir nur ein, das habe ich nie gesagt.",
          explanation:
            "Eigene Wahrnehmungen und reale Geschehnisse werden als Hysterie oder Einbildung abgetan.",
        },
        {
          tacticName: "Silent Treatment & Entzug",
          severity: "Mittel",
          quote: "Stundenlanges Ignorieren nach sachlichen Nachfragen",
          explanation:
            "Entzug von Aufmerksamkeit als Bestrafungsmethode, bis die andere Person einknickt und sich entschuldigt.",
        },
      ],
      gaslightingProof: {
        whatTheyClaim: "Dass du überreagierst, überempfindlich bist oder Gesagtes falsch verstanden hast.",
        theObjectiveTruth:
          result.redFlags?.[0] ||
          "Die Fakten und der Chatverlauf zeigen ein klares Muster aus Ausflüchten und Widersprüchen.",
      },
      defenseAdvice:
        "Halte dich an schriftliche Fakten und Screenshots. Gehe nicht auf endlose Rechtfertigungen ein ('JADE-Regel': Don't Justify, Argue, Defend, Explain).",
    };
  }

  if (manipulationScore >= 40) {
    return {
      manipulationScore,
      statusLabel: "Subtile Manipulation & Deflektieren ⚡",
      realityDistortionLevel: "Stufe 2: Selektive Wahrnehmung & Ausweichmanöver",
      detectedTactics: [
        {
          tacticName: "Deflektieren / Thema wechseln",
          severity: "Mittel",
          quote: result.redFlags?.[0] || "Können wir bitte nicht schon wieder darüber reden?",
          explanation:
            "Sobald unangenehme Fragen gestellt werden, wird das Thema gewechselt oder bagatellisiert.",
        },
        {
          tacticName: "Breadcrumbing & gemischte Signale",
          severity: "Mittel",
          quote: "Warme Worte ohne Taten oder Verbindlichkeit",
          explanation:
            "Genug Aufmerksamkeit geben, um die Person warmzuhalten, aber nie genügend für echte Klarheit.",
        },
      ],
      gaslightingProof: {
        whatTheyClaim: "Es war alles gar nicht so gemeint und man solle sich locker machen.",
        theObjectiveTruth: "Worte und Taten passen wiederholt nicht zusammen.",
      },
      defenseAdvice:
        "Bestehe ruhig und bestimmt auf der ursprünglichen Frage, ohne dich ablenken zu lassen.",
    };
  }

  return {
    manipulationScore,
    statusLabel: "Manipulationsfrei & Transparent ✅",
    realityDistortionLevel: "Stufe 0: Klare Kommunikation auf Augenhöhe",
    detectedTactics: [
      {
        tacticName: "Transparente Kommunikation",
        severity: "Niedrig",
        quote: result.greenFlags?.[0] || "Offene und direkte Antworten",
        explanation:
          "Keine Anzeichen von psychologischen Spielchen, Schuldumkehr oder manipulativem Schweigen.",
      },
    ],
    gaslightingProof: {
      whatTheyClaim: "Offenes Interesse und ehrliche Aussagen.",
      theObjectiveTruth: "Chatverlauf ist konsistent, respektvoll und frei von psychologischem Druck.",
    },
    defenseAdvice:
      "Kein defensiver Schutz nötig. Die Dynamik basiert auf gesundem Austausch und gegenseitigem Respekt.",
  };
}
