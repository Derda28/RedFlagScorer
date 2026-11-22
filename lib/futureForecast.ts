import { AnalysisResult, FutureForecast } from "@/types";

/**
 * Stellt sicher, dass die Zukunftsprognose (FutureForecast)
 * immer vollständig und treffsicher vorhanden ist.
 */
export function ensureFutureForecast(result: AnalysisResult): FutureForecast {
  if (result.futureForecast) {
    return result.futureForecast;
  }

  const redFlagScore = result.redFlagScore ?? 50;
  const delusionScore = result.delusionScore ?? 50;

  // Überlebensrate / Erfolgswahrscheinlichkeit
  const survivalRate = Math.max(4, Math.min(96, Math.round(100 - redFlagScore * 0.85 - delusionScore * 0.15)));

  if (redFlagScore >= 75) {
    return {
      relationshipSurvivalRate: survivalRate,
      outcomeHeadline: "Vorhersehbares Ghosting & Kontaktabbruch 📉",
      timeline: [
        {
          timeframe: "In 2 Wochen",
          prediction: "Antwortzeiten dehnen sich auf über 24 Stunden aus. Erste Ausreden wie 'Mega Stress auf der Arbeit'.",
          likelihood: 88,
          dangerLevel: "Riskant",
        },
        {
          timeframe: "In 1 Monat",
          prediction: "Totale Funkstille oder ein plötzliches 'Lass uns einfach Freunde bleiben'-Geständnis aus dem Nichts.",
          likelihood: 79,
          dangerLevel: "Kritisch",
        },
        {
          timeframe: "In 3 Monaten",
          prediction: "Zombie-Comeback: Schreibt um 02:00 Uhr 'Hey, wie geht's dir eigentlich?', sobald die andere Option weg ist.",
          likelihood: 72,
          dangerLevel: "Riskant",
        },
      ],
      bestCaseScenario:
        "Du setzt sofort eine klare Grenze, investierst null Energie mehr und rettest deinen Stolz.",
      worstCaseScenario:
        "Du schreibst weitere Romane, rennst hinterher und endest als unbezahlter emotionaler Mülleimer.",
      breakingPointTrigger:
        "Der Moment, in dem du eine verbindliche Zusage oder ein klares Bekenntnis einforderst.",
      exitStrategy:
        "Zieh sofort die Reißleine: Keine Nachrichten mehr von deiner Seite. Spiegle die Kälte oder blockiere konsequent.",
    };
  }

  if (redFlagScore >= 45) {
    return {
      relationshipSurvivalRate: survivalRate,
      outcomeHeadline: "Situationship-Dauerschleife mit Katerstimmung 🌀",
      timeline: [
        {
          timeframe: "In 2 Wochen",
          prediction: "Ein vielversprechendes Treffen mit hoher Euphorie, gefolgt von tagelanger Verwirrung.",
          likelihood: 75,
          dangerLevel: "Riskant",
        },
        {
          timeframe: "In 2 Monaten",
          prediction: "Das 'Was sind wir eigentlich?'-Gespräch wird vertagt oder mit 'Lass es einfach auf uns zukommen' abgewürgt.",
          likelihood: 68,
          dangerLevel: "Riskant",
        },
        {
          timeframe: "In 6 Monaten",
          prediction: "Einer von beiden verliebt sich unglücklich, während der andere unverbindlich bleibt.",
          likelihood: 60,
          dangerLevel: "Harmlos",
        },
      ],
      bestCaseScenario:
        "Ein offenes Gespräch auf Augenhöhe deckt die wahren Absichten auf und schafft sofortige Klarheit.",
      worstCaseScenario:
        "Monatelanges Warten auf Brotkrumen, während andere Chancen verpasst werden.",
      breakingPointTrigger:
        "Wenn einer von beiden eine exklusive Verabredung verlangt oder Eifersucht ins Spiel kommt.",
      exitStrategy:
        "Stelle innerhalb der nächsten 7 Tage die Gretchenfrage ('Wohin führt das für dich?'). Wer ausweicht, hat sich bereits entschieden.",
    };
  }

  return {
    relationshipSurvivalRate: survivalRate,
    outcomeHeadline: "Stabiles Potenzial für ein echtes Happy End 💍",
    timeline: [
      {
        timeframe: "In 2 Wochen",
        prediction: "Entspannte Regelmäßigkeit im Chat ohne künstliche Verzögerungsspielchen.",
        likelihood: 92,
        dangerLevel: "Harmlos",
      },
      {
        timeframe: "In 2 Monaten",
        prediction: "Erstes gemeinsames Wochenende oder tiefgründigere Gespräche über Zukunfts-Pläne.",
        likelihood: 85,
        dangerLevel: "Harmlos",
      },
      {
        timeframe: "In 1 Jahr",
        prediction: "Feste, krisenfeste Partnerschaft oder tiefe Freundschaft auf Augenhöhe.",
        likelihood: 78,
        dangerLevel: "Harmlos",
      },
    ],
    bestCaseScenario:
      "Eine gesunde, sichere und humorvolle Beziehung, in der beide ohne Masken sie selbst sein können.",
    worstCaseScenario:
      "Alltagsroutine schleicht sich ein, wenn man vergisst, die gegenseitige Wertschätzung aufrechtzuerhalten.",
    breakingPointTrigger:
      "Unvorhergesehene Stressphasen von außen – hier zeigt sich, wie gut ihr als Team zusammenhaltet.",
    exitStrategy:
      "Kein Exit nötig! Bleib authentisch, halte die ehrliche Kommunikation bei und genieße die Green Flags.",
  };
}
