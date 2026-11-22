import { AnalysisResult, SmartReply, UserPersona } from "@/types";

/**
 * Erzeugt kontextbezogene, maßgeschneiderte Antwort-Vorschläge
 * basierend auf dem KI-Urteil, den Red Flags und der Beziehungsdynamik.
 */
export function getOrGenerateSmartReplies(
  result: AnalysisResult,
  persona?: UserPersona
): SmartReply[] {
  if (result.smartReplies && result.smartReplies.length > 0) {
    return result.smartReplies;
  }

  const partnerName = persona?.partnerName || result.characterAnalysis?.partner?.nameOrRole || "ihn/sie";
  const isFamily = persona?.relationshipType === "family";
  const isWork = persona?.relationshipType === "work";
  const isHighRedFlag = result.redFlagScore >= 70;

  if (isFamily) {
    return [
      {
        id: "rep_fam_direct",
        category: "direct",
        label: "🕊️ Liebevoll, aber klare Grenze",
        replyText: "Ich hab dich lieb, aber ich brauche gerade etwas Raum für mich. Ich melde mich morgen in Ruhe bei dir.",
        strategyReason: "Nimmt das Drama raus und blockiert passives Guilt-Tripping ohne Streit.",
      },
      {
        id: "rep_fam_savage",
        category: "savage",
        label: "🔥 Klare Ansage (Grenze setzen)",
        replyText: "Ich treffe meine Entscheidungen als erwachsene Person selbst. Lass uns das bitte nicht wieder zu einem Streit machen.",
        strategyReason: "Stoppt emotionale Manipulation und setzt unmissverständliche Grenzen.",
      },
      {
        id: "rep_fam_mirror",
        category: "mirror",
        label: "❄️ Neutraler Minimalismus",
        replyText: "Alles klar, danke für die Info. Schönes Wochenende!",
        strategyReason: "Bietet null Angriffsfläche für Diskussionen.",
      },
      {
        id: "rep_fam_humor",
        category: "humor",
        label: "😏 Humorvolle Entschärfung",
        replyText: "Atme mal tief durch, die Welt geht nicht unter! 😉 Wir hören uns später.",
        strategyReason: "Nimmt die Hektik und Schärfe aus der Situation.",
      },
    ];
  }

  if (isWork) {
    return [
      {
        id: "rep_work_direct",
        category: "direct",
        label: "💼 Professionell & Bestimmt",
        replyText: "Danke für das Update. Ich schaue mir das morgen während der regulären Arbeitszeiten an.",
        strategyReason: "Schützt die Freizeit und demonstriert gesunde Work-Life-Grenzen.",
      },
      {
        id: "rep_work_mirror",
        category: "mirror",
        label: "❄️ Sachlich knapp",
        replyText: "Zur Kenntnis genommen. Details folgen per Mail.",
        strategyReason: "Zieht das Gespräch auf die offizielle Ebene und stoppt unnötiges Hin und Her.",
      },
      {
        id: "rep_work_savage",
        category: "savage",
        label: "🔥 Klare Priorisierung",
        replyText: "Aufgrund aktueller Deadlines hat das frühestens übermorgen Priorität. Bitte vorher abstimmen.",
        strategyReason: "Signalisiert Souveränität statt ständiger Verfügbarkeit.",
      },
      {
        id: "rep_work_humor",
        category: "humor",
        label: "😏 Kollegial locker",
        replyText: "Challenge accepted – aber erst nach dem ersten Kaffee morgen früh! ☕",
        strategyReason: "Freundlich, blockt aber Wochenend- oder Feierabendstress ab.",
      },
    ];
  }

  // Standard: Dating / Beziehung / Crush / Ex
  if (isHighRedFlag) {
    return [
      {
        id: "rep_savage_1",
        category: "savage",
        label: "🔥 Schlagfertig & Souverän",
        replyText: "Hey, hab grade gesehen, dass du nach 7 Stunden geantwortet hast. Alles gut, ich bin jetzt verplant. Schönen Abend noch!",
        strategyReason: "Dreht den Spieß sofort um: Zeigt, dass deine Zeit wertvoll ist und du nicht auf Abruf wartest.",
      },
      {
        id: "rep_mirror_1",
        category: "mirror",
        label: "❄️ Low-Effort Mirror (Eiskalt)",
        replyText: "k",
        strategyReason: "Der ultimative Ego-Dämpfer. Spiegelt die Trockenheit des Partners mit minimalem Energieaufwand.",
      },
      {
        id: "rep_direct_1",
        category: "direct",
        label: "🕊️ Klartext (Klar Schiff machen)",
        replyText: "Ich merk, dass wir völlig unterschiedliche Vorstellungen von Kommunikation haben. Lass es uns einfach hierbei belassen. Alles Gute dir!",
        strategyReason: "Beendet Mindgames und Zeitverschwendung auf erwachsene, respektvolle Art.",
      },
      {
        id: "rep_humor_1",
        category: "humor",
        label: "😏 Sarkastischer Tease",
        replyText: "Ging ja fix! Hast du die Antwort zu Fuß überbracht? 😂",
        strategyReason: "Entlarvt die Reaktionszeit mit Humor, ohne verbittert oder beleidigt zu wirken.",
      },
    ];
  }

  // Moderate / Low Red Flags
  return [
    {
      id: "rep_humor_2",
      category: "humor",
      label: "😏 Charmant & Spielerisch",
      replyText: "Wenn du mich so vermisst, musst du dir schon mehr Mühe geben als ein 'haha ja' 😉",
      strategyReason: "Setzt spielerisch einen Standard und fordert mehr echtes Investment ein.",
    },
    {
      id: "rep_direct_2",
      category: "direct",
      label: "🕊️ Offen & Direkt",
      replyText: "Lass uns doch die Tage einfach kurz telefonieren oder was trinken gehen – schreiben dauert mir zu lange.",
      strategyReason: "Trennt Spreu vom Weizen: Wer wirklich will, willigt ein; wer nur schreibt, springt ab.",
    },
    {
      id: "rep_mirror_2",
      category: "mirror",
      label: "❄️ Entspannt & Unabhängig",
      replyText: "Passt! Melde dich einfach, wenn es bei dir passt.",
      strategyReason: "Null Druck, signalisiert absolute Unabhängigkeit und hohes Selbstwertgefühl.",
    },
    {
      id: "rep_savage_2",
      category: "savage",
      label: "🔥 Grenzen setzen",
      replyText: "Ich bin kein Fan von spontanen 23-Uhr-Plänen. Lass uns vorher was Festes ausmachen oder lassen.",
      strategyReason: "Verhindert die 'Booty-Call'- oder 'Nur-bei-Langeweile'-Schublade.",
    },
  ];
}
