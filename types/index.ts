export type PersonGender = "männlich" | "weiblich" | "divers";

export type RelationshipType =
  | "dating"        // Dating / Kennenlernphase / Situationship
  | "relationship"  // Feste Beziehung (Freund / Freundin / Partner)
  | "crush"         // Crush / Schwarm
  | "ex"            // Ex-Partner(in)
  | "friendship"    // Beste(r) Freund(in) / Kumpel
  | "family"        // Familie (Mutter, Vater, Geschwister)
  | "work"          // Kollege / Chef / Arbeit
  | "other";        // Sonstige / Unbekannt

export type ZodiacSign =
  | "Widder"
  | "Stier"
  | "Zwillinge"
  | "Krebs"
  | "Löwe"
  | "Jungfrau"
  | "Waage"
  | "Skorpion"
  | "Schütze"
  | "Steinbock"
  | "Wassermann"
  | "Fische"
  | "Unbekannt";

export type ToneStyle = "genz" | "normal" | "mature" | "diplomatic";

// Helper to determine the tone style automatically by age:
// - bis 24: generation z ("genz")
// - 25 bis 45: normale alltagssprache ("normal")
// - 46 bis 55: erwachsen & reif ("mature")
// - ab 56: diplomatisch & sanft ("diplomatic")
export function getToneByAge(age?: number): ToneStyle {
  if (age === undefined || isNaN(age) || age <= 0) return "genz";
  if (age <= 24) return "genz";
  if (age <= 45) return "normal";
  if (age <= 55) return "mature";
  return "diplomatic";
}

export function getToneLabel(tone: ToneStyle): string {
  switch (tone) {
    case "genz":
      return "Jugendsprache & Social Media (bis 24)";
    case "normal":
      return "Alltagssprache (25–45)";
    case "mature":
      return "Erwachsen & Reif (46–55)";
    case "diplomatic":
      return "Diplomatisch & Sanft (ab 56)";
  }
}

export interface ChatPreviewMessage {
  id: string;
  senderName: string;
  text: string;
  time?: string;
  isUser: boolean; // true = rechts (Hauptperson/Grün), false = links (Partner/Grau)
}

export interface UserPersona {
  userName: string;
  userGender?: PersonGender;
  userAge?: number;             // Alter des Benutzers
  userZodiac?: ZodiacSign;      // Sternzeichen des Benutzers
  relationshipType?: RelationshipType;
  partnerName?: string;
  partnerGender?: PersonGender;
  partnerZodiac?: ZodiacSign;   // Sternzeichen des Chatpartners
  toneStyle?: ToneStyle;        // Gewählter Sprachstil
  swapSides?: boolean;          // Wenn true: Rollen / Seiten im Chat wurden vertauscht (User ist links statt rechts)
  userBubbleSide?: "right" | "left"; // Ob die Sprechblasen der Hauptperson rechts oder links liegen
}

export interface AstroAnalysis {
  userSign: string;             // z. B. "Skorpion" oder "Erraten: Zwillinge"
  partnerSign: string;          // z. B. "Stier" oder "Erraten: Wassermann"
  compatibilityScore: number;   // 0 - 100
  cosmicVerdict: string;        // Witziger, treffender Astro-Roast / Harmonie-Check
  elementClash: string;         // z. B. "Feuer trifft Wasser: Dampfkessel-Explosion"
}

export interface SecretDynamics {
  otherRelationshipProbability: number; // Wahrscheinlichkeit für eine andere feste Beziehung (0 - 100%)
  otherRelationshipClues: string[];     // Indizien (z. B. "Keine Antworten ab 20 Uhr", "Nur heimliche Uhrzeiten")
  rosterProbability: number;            // Wahrscheinlichkeit, dass jemand mehrere Personen am Laufen hat ("Roster/Rotiert") (0 - 100%)
  rosterClues: string[];                // Indizien (z. B. "Unpersönliche Standardfloskeln", "Nennt keinen Namen")
  verdict: string;                      // Scharfes Fazit zu Heimlichtuerei & Roster
}

export interface PersonCharacter {
  nameOrRole: string;           // "Du" oder Name des Partners
  gender?: string;              // z. B. "männlich" | "weiblich"
  relationshipContext?: string; // Kontext z. B. "Feste Beziehung", "Mutter", "Dating"
  archetype: string;            // Individueller, kreativer Archetyp (z. B. "Der überanalytische People-Pleaser")
  attachmentStyle: string;      // z. B. "Ängstlich (Anxious)", "Vermeidend (Avoidant)", "Sicher (Secure)"
  communicationStyle: string;   // Wie kommuniziert die Person konkret? (Taktik, Floskeln, Verzögerung)
  traits: string[];             // Spezifische Verhaltensweisen aus diesem Chat
  hiddenIntent: string;         // Versteckte Motive / Absichten
}

export interface SmartReply {
  id: string;
  category: "savage" | "mirror" | "direct" | "humor";
  label: string;          // z. B. "🔥 Schlagfertig / Savage"
  replyText: string;      // Der genaue Text zum Abschicken
  strategyReason: string; // Taktische Begründung
}

export interface ClownMeter {
  score: number;       // 0 - 100: 0 = "Gesunder Menschenverstand", 100 = "Richtiger Clown"
  label: string;       // z. B. "Richtiger Zirkus-Clown 🤡", "Leichte Delusion", "Gesunder Verstand"
  stage: string;       // Stufen-Bezeichnung (z. B. "Volle Manege", "Clown-Schule", "Bodenständig")
  roast: string;       // Bissiger Kommentar zum Clown-Level
  clownMoment: string; // Der größte Clown-Moment aus dem Chat (konkretes Zitat/Verhalten)
}

export interface PsychometerTrait {
  traitName: string;   // z. B. "Eifersucht", "Kontrollbedürfnis", "Verlustangst", "Kritikunfähigkeit", "People-Pleasing"
  evaluation: "Gesund / Begründet" | "Leicht ungesund" | "Toxisch & Manipulativ" | "Ungesund & Toxisch" | string;
  isHealthy: boolean;  // true = gesunde Reaktion, false = ungesund / toxisch
  reasoningAssessment: string; // Kann die Person das begründen oder ist es reine Willkür/Projektion?
  verdict: string;     // Psychologische Erklärung (z. B. "Ungesunde Eifersucht: Er hat keine Belege, will aber kontrollieren...")
  chatEvidence: string;// Beleg/Zitat aus dem Chat
}

export interface Psychometer {
  stabilityScore: number;       // 0 - 100: Psychische & emotionale Reife / Stabilität (0 = Toxisch/Instabil, 100 = Hochgradig stabil)
  statusLabel: string;          // z. B. "Toxische Projektion", "Emotionale Reife", "Manipulatives Kontrollmuster"
  dominantTrait: PsychometerTrait; // Die auffälligste Charaktereigenschaft (z. B. Eifersucht, Kritikunfähigkeit)
  psychologicalDiagnosis: string; // Tiefenpsychologischer Befund der Psyche
}

export interface ManipulationTactic {
  tacticName: string;         // z. B. "Gaslighting", "Schuldumkehr (DARVO)", "Silent Treatment", "Lovebombing", "Passive Aggression"
  severity: "Niedrig" | "Mittel" | "Alarmierend" | string;
  quote: string;              // Zitat oder Verhalten aus dem Chat
  explanation: string;        // Wie die Person hier manipuliert
}

export interface GaslightingDetector {
  manipulationScore: number;  // 0 - 100%
  statusLabel: string;        // z. B. "Akutes Gaslighting ⚠️", "Verdeckte Schuldumkehr", "Manipulationsfrei ✅"
  realityDistortionLevel: string; // z. B. "Stufe 4: Verdreht nachweisbare Fakten"
  detectedTactics: ManipulationTactic[];
  gaslightingProof?: {
    whatTheyClaim: string;    // Was die Person dir einreden will
    theObjectiveTruth: string;// Was wirklich im Chat passiert ist
  };
  defenseAdvice: string;      // Psychologischer Selbstschutz-Tipp gegen dieses Muster
}

export interface FutureForecastMilestone {
  timeframe: string;          // z. B. "In 2 Wochen", "In 3 Monaten", "In 1 Jahr"
  prediction: string;         // Was mit hoher Wahrscheinlichkeit passiert
  likelihood: number;         // 0 - 100%
  dangerLevel: "Harmlos" | "Riskant" | "Kritisch" | string;
}

export interface FutureForecast {
  relationshipSurvivalRate: number; // 0 - 100% (Überlebenschance der Dynamik/Beziehung)
  outcomeHeadline: string;          // z. B. "Vorhersehbares Ghosting im Anflug 📉", "Gemeinsamer Urlaubsstreit 🏝️", "Traumpaar-Potenzial 💍"
  timeline: FutureForecastMilestone[];
  bestCaseScenario: string;         // Bestes mögliches Szenario
  worstCaseScenario: string;        // Schlimmstes zu erwartendes Szenario
  breakingPointTrigger: string;     // Was genau das Fass zum Überlaufen bringen wird (z. B. "Wenn du das erste Mal Rechenschaft forderst")
  exitStrategy: string;             // Wie du unbeschadet aus der Sache rauskommst oder sie rettest
}

export interface AnalysisResult {
  redFlagScore: number;         // 0 - 100
  delusionScore: number;        // 0 - 100
  statusLabel: string;          // Frei von der KI erfundener, viraler Titel (z. B. "Situationship-Schleudertrauma")
  vibeTag: string;              // Kurzer dynamischer Vibe (z. B. "Machtspielchen mit Ansage", "Dopamin-Casino")
  redFlagComment: string;       // Individueller 1-Zeiler Roast zum Red Flag Score
  delusionComment: string;      // Individueller 1-Zeiler Roast zum Delusion Score
  verdictTitle: string;         // Kreative Überschrift für das Urteil (z. B. "Diagnose: Ego-Fütterung")
  verdict: string;              // Knallhartes, maßgeschneidertes 2-3 Sätze Fazit
  redFlags: string[];           // Konkrete Zitate / Belege aus dem Chat
  greenFlags: string[];         // Konkreter Beleg oder ironischer Kommentar
  advice: string;               // Witziger, messerscharfer Handlungstipp
  metrics: {
    effortUserPercent: number;
    effortPartnerPercent: number;
    avgResponseTimeUser: string;
    avgResponseTimePartner: string;
    balanceComment: string;     // Witzige Zusammenfassung des Ungleichgewichts
  };
  secretDynamics: SecretDynamics; // NEU: Andere Beziehung & Mehrere am Laufen (Roster)
  astroAnalysis: AstroAnalysis;   // NEU: Sternzeichen-Check & kosmische Dynamik
  characterAnalysis: {
    user: PersonCharacter;
    partner: PersonCharacter;
  };
  modelAccuracy?: number;       // NEU: Berechnete Richtigkeit / Modell-Genauigkeit in % (z. B. 85%)
  smartReplies?: SmartReply[];  // NEU: Maßgeschneiderte Antwort-Vorschläge
  clownMeter?: ClownMeter;      // NEU: Clown- / Delusion-o-Meter (0 = Gesunder Verstand, 100 = Richtiger Clown)
  psychometer?: Psychometer;    // NEU: Psychometer (Psyche-Check: Gesund vs. Ungesund)
  gaslightingDetector?: GaslightingDetector; // NEU: Gaslighting & Manipulation Detector
  futureForecast?: FutureForecast;           // NEU: Zukunftsprognose & Zeitstrahl
}

export type ProfilePlatform = "Instagram" | "TikTok" | "Tinder" | "Snapchat" | "Auto";

export interface ProfileAnalysisResult {
  platform: ProfilePlatform;
  auraScore: number;
  cringeLevel: number;
  riskLevel: "Niedrig" | "Mittel" | "Hoch" | "Toxisch";
  archetype: string;
  bioRoast: string;
  ratioVerdict: string;
  photoAesthetic: string;
  redFlags: string[];
  greenFlag: string;
  bestOpener: string;
  dominantEnergy: string;
}

export interface PresetChat {
  id: string;
  title: string;
  tag: string;
  platform: "WhatsApp" | "Instagram" | "iMessage" | "Tinder";
  previewImage: string;
  mockResult: AnalysisResult;
}

export interface PresetProfile {
  id: string;
  title: string;
  tag: string;
  platform: ProfilePlatform;
  previewImage: string;
  mockResult: ProfileAnalysisResult;
}

export interface WhatsAppMetrics {
  totalMessages: number;
  participants: {
    name: string;
    messageCount: number;
    wordCount: number;
    percentage: number;
  }[];
  nightMessagesCount: number;
  ratioString: string;
  dateRange: string;
  previewSnippet: string;
  parsedMessages?: ChatPreviewMessage[]; // Extrahierte Nachrichten für die WhatsApp-Vorschau & Parteien-Tausch
}

export type HistoryItemType = "chat" | "profile";

export interface HistoryItem {
  id: string;
  timestamp: number;
  type: HistoryItemType;
  title: string;
  subtitle: string;
  score: number;       // Red Flag Score oder Aura Score
  scoreLabel: string;  // z. B. "Red Flag Score" oder "Aura Score"
  modelAccuracy?: number; // Modell-Richtigkeit in %
  chatResult?: AnalysisResult;
  profileResult?: ProfileAnalysisResult;
  previewSnippet?: string;
}
