import { AnalysisResult, ClownMeter, Psychometer } from "@/types";

/**
 * Stellt sicher, dass das Clown- / Delusion-o-Meter immer vollständig vorhanden ist.
 * Skala: 0 = "Gesunder Menschenverstand", 100 = "Richtiger Clown 🤡"
 */
export function ensureClownMeter(result: AnalysisResult): ClownMeter {
  if (result.clownMeter) {
    return result.clownMeter;
  }

  const score = result.delusionScore ?? 75;
  let label = "Zirkusreif 🎪";
  let stage = "Clown-Schule 🤡";
  let roast = "Ein Hauch von Hoffnung, aber der Zirkus steht schon.";

  if (score >= 85) {
    label = "Richtiger Zirkus-Clown 🤡";
    stage = "Vollzeit-Clown mit roter Nase";
    roast = result.delusionComment || "Du hast nicht nur ein Ticket für den Zirkus gekauft, du leitest die Manege.";
  } else if (score >= 65) {
    label = "Zirkusreif 🎪";
    stage = "Clown-Azubi im 3. Lehrjahr";
    roast = result.delusionComment || "Gefährlich nah an der Manege – du suchst nach Signalen, wo nur Staub liegt.";
  } else if (score >= 40) {
    label = "Leichte rosarote Brille 👓";
    stage = "Gelegentlicher Realitätsverlust";
    roast = "Noch kein Vollzeit-Clown, aber die rote Nase liegt schon griffbereit.";
  } else if (score >= 20) {
    label = "Bodenständig & Wachsam 🔍";
    stage = "Gesunde Skepsis";
    roast = "Du lässt dich nicht so schnell einwickeln und hinterfragst die Fakten.";
  } else {
    label = "Gesunder Menschenverstand 🧠";
    stage = "100% Realitätscheck bestanden";
    roast = "Null Delusion. Du siehst die Dinge messerscharf genau so, wie sie sind.";
  }

  const clownMoment =
    result.redFlags?.[0] ||
    "Hofft nach 7 Stunden Funkstille immer noch auf eine romantische Wende.";

  return {
    score,
    label,
    stage,
    roast,
    clownMoment,
  };
}

/**
 * Stellt sicher, dass das Psychometer (Psyche-Check: Gesund vs. Ungesund)
 * immer vollständig vorhanden ist.
 */
export function ensurePsychometer(result: AnalysisResult): Psychometer {
  if (result.psychometer) {
    return result.psychometer;
  }

  const partnerChar = result.characterAnalysis?.partner;
  const isHighRedFlag = (result.redFlagScore ?? 50) >= 60;
  const stabilityScore = Math.max(10, Math.min(95, 100 - (result.redFlagScore ?? 50)));

  if (isHighRedFlag) {
    return {
      stabilityScore,
      statusLabel: "Ungesunde Dynamik & toxische Tendenzen",
      dominantTrait: {
        traitName: partnerChar?.archetype?.toLowerCase().includes("eifersucht")
          ? "Eifersucht & Verlustangst"
          : partnerChar?.archetype?.toLowerCase().includes("kontroll")
          ? "Kontrollzwang"
          : "Emotionale Vermeidung & Distanzierung",
        evaluation: "Toxisch & Manipulativ",
        isHealthy: false,
        reasoningAssessment: "Reine Projektion eigener Unsicherheiten ohne rationale Begründung.",
        verdict:
          partnerChar?.communicationStyle ||
          "Nutzt Schweigen oder Vorwürfe als Kontrollmechanismus, statt ehrlich über eigene Unsicherheiten zu sprechen.",
        chatEvidence: result.redFlags?.[0] || "Vermeidet verbindliche Antworten und erzeugt Schuldgefühle.",
      },
      psychologicalDiagnosis:
        result.characterAnalysis?.partner?.hiddenIntent ||
        "Instabile emotionale Verfügbarkeit mit manipulativem Rückzugs- und Kontrollmuster.",
    };
  }

  return {
    stabilityScore,
    statusLabel: "Überwiegend gesunde & reflektierte Psyche",
    dominantTrait: {
      traitName: "Selbstreflexion & Beziehungsreife",
      evaluation: "Gesund / Begründet",
      isHealthy: true,
      reasoningAssessment: "Kann eigene Wünsche und Grenzen transparent und respektvoll begründen.",
      verdict: "Reagiert auf Augenhöhe, ohne die andere Person emotional zu verunsichern.",
      chatEvidence: result.greenFlags?.[0] || "Gegenseitiger Respekt und transparente Erreichbarkeit.",
    },
    psychologicalDiagnosis:
      "Stabile emotionale Reife ohne Anzeichen von Gaslighting, Lovebombing oder manipulativer Eifersucht.",
  };
}
