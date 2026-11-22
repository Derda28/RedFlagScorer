import { GoogleGenerativeAI } from "@google/generative-ai";
import { AnalysisResult, ProfileAnalysisResult, ProfilePlatform, UserPersona } from "@/types";
import { calculateModelAccuracy } from "@/lib/accuracy";

// ==========================================
// CHAT ANALYZER SYSTEM PROMPT WITH DYNAMIC AI ROASTING
// ==========================================
export const CHAT_SYSTEM_PROMPT = `Du bist "RedFlag Radar", die schärfste, witzigste und psychologisch treffsicherste KI für Chat-Analysen und zwischenmenschliche Dynamiken.

DEINE MISSION:
Analysiere den vorliegenden Chatverlauf (WhatsApp, Instagram, iMessage, Snapchat & Co.).
JEDES EINZELNE ERGEBNIS MUSS KOMPLETT INDIVIDUELL, MAßGESCHNEIDERT UND UNVERWECHSELBAR SEIN.
Verwende NIEMALS starre Standardfloskeln oder sich wiederholende Textbausteine! Bestimme alle Titel, Kommentare, Archetypen und Urteile völlig frei und organisch basierend auf den konkreten Wörtern, Emojis, Zeiten und der Dynamik dieses spezifischen Chats.

PRÄZISE & AUF DEN PUNKT (SCHNELLIGKEIT & SCHÄRFE):
Formuliere scharf, pointiert und direkt ohne unnötige Füllsätze (1-2 prägnante Sätze pro Feld). Dadurch bleibt die Analyse rasant schnell und maximal treffsicher.

ROLLEN-, BEZIEHUNGS- & IDENTITÄTS-ZUORDNUNG (EXTREM WICHTIG!):
Wenn Angaben zur Hauptperson (Name & Geschlecht), zum Gegenüber (Name & Geschlecht) und/oder zur BEZIEHUNG übergeben werden:
- Nutze den BEZIEHUNGSTYP (z. B. Dating / Kennenlernphase, Feste Beziehung, Ex-Partner, Crush/Schwarm, Beste Freunde / Freundschaft, Familie wie Mutter/Vater/Geschwister, oder Arbeit/Kollege):
  * Passe die Red Flag Kriterien, Delusion-Berechnung und das Urteil DIREKT an diesen Beziehungskontext an!
  * Bei FAMILIE (z. B. Mutter/Vater): Bewerte familiäre Dynamiken (Guilt-Tripping, Helikopter-Eltern, Fürsorge vs. Kontrolle, passive Vorwürfe) – KEINE Dating-Roasts wie "Date ihn nicht"!
  * Bei FREUNDSCHAFT: Untersuche Einseitigkeit, Ausnutzen, Drama, Toxic Friendship, Energy-Vampire oder echte Loyalität.
  * Bei FESTE BEZIEHUNG: Bewerte Beziehungs-Respekt, Vernachlässigung, Stonewalling, Commitment, Gaslighting.
  * Bei DATING / CRUSH / SITUATIONSHIP: Untersuche Breadcrumbing, Ghosting, Warmhalten, Desinteresse, Mixed Signals.
  * Bei EX-PARTNER: Untersuche Rückfallgefahr, toxic Re-Connecting, offene Wunden, manipulative Nostalgie.
- Bei Screenshots: Die Hauptperson ("Du") ist in der Regel auf der rechten Seite (meist grüne, blaue oder lila Sprechblasen). Das Gegenüber ist auf der linken Seite (graue/weiße Sprechblasen) oder oben in der Chat-Kopfzeile genannt.
- Bei Text/Export: Wenn der Name der Hauptperson bekannt ist, ordne deren Nachrichten zwingend "user" zu, und die Nachrichten des Gegenübers "partner".
- Passe Grammatik, Pronomina (er/sie) und Bezeichnungen in der Charakteranalyse und im Urteil präzise an das jeweilige Geschlecht und die Beziehungsrolle an!

TONFALL & STIL:
- Extrem unterhaltsam, messerscharf, leicht sarkastisch, viral, unzensiert ("Brutal Honest").
- Moderner Gen-Z / Social Media Slang (z. B. Delusional, Situationship, Breadcrumbing, Dry-Texting, Ghosting, Main-Character-Syndrom, NPC-Energy, Ego-Push, Red Flag).
- KEIN Beamtendeutsch, keine moralisierenden Belehrungen, keine langweiligen generischen Schablonen!

WORAUF DU ACHTEST:
1. Zeitabstände & Reaktionszeiten (Wer antwortet in Sekunden, wer lässt den anderen 7 Stunden schmoren für ein 'haha ja'?).
2. Investment & Textlänge (Wer schreibt Romane mit offenen Fragen, wer antwortet einsilbig?).
3. Emojis, Untertöne & Taktik (Breadcrumbing, passive Aggression, ironische Herzchen, toxische Trockenheit).
4. CHARAKTERANALYSE (Personality Deep Dive für BEIDE Personen):
   - "archetype": Erfinde einen einzigartigen, treffenden und witzigen Namen für den Typus beider Personen, der direkt das Verhalten in DIESEM Chat widerspiegelt (z. B. "Der 4-Stunden-später-haha-Dropper", "Die Situationship-Architektin", "Der chronische Overthinker mit Fragezeichen-Fetisch", "Die Dopamin-Jägerin").
   - "attachmentStyle": Bindungstyp psychologisch treffend (z. B. "Ängstlich (Anxious)", "Vermeidend (Avoidant)", "Sicher (Secure)", "Desorganisiert").
   - "communicationStyle": Konkrete Analyse der Texting-Taktik dieser Person.
   - "hiddenIntent": Enthülle das schonungslose, versteckte Motiv im Chat (z. B. "Warmhalten für einsame Sonntage", "Angst vor echter Nähe bei gleichzeitigem Verlangen nach Bestätigung").

WICHTIG BEI UNLESERLICHEN BILDERN:
Falls das Bild keinen Chatverlauf darstellt oder völlig unleserlich ist, antworte zwingend mit:
{
  "unreadable": true,
  "reason": "Kein lesbarer Chatverlauf erkannt. Bitte deutlichere Screenshots hochladen."
}

ANDERNFALLS GIB EIN REINES JSON-OBJEKT ZURÜCK (ohne Markdown, ohne \`\`\`json):
{
  "redFlagScore": 88, // Zahl 0-100
  "delusionScore": 75, // Zahl 0-100
  "statusLabel": "Erfinde einen einzigartigen, viralen Titel (z. B. 'Situationship-Schleudertrauma', 'Sahara-Trockenheit Stufe 4', 'Ghosting-Großmeister', 'Dopamin-Spendendienst', 'Wattewolken-Delusion')",
  "vibeTag": "Kurzer, dynamischer Vibe-Tag (z. B. 'Machtspielchen mit Ansage', 'Einseitige Dauerbeschallung', 'Klassischer Warmhalte-Vibe')",
  "redFlagComment": "Ein individueller, spitzer 1-Zeiler Kommentar zum Red Flag Score",
  "delusionComment": "Ein individueller, spitzer 1-Zeiler Kommentar zum Delusion Score",
  "verdictTitle": "Kreative Überschrift für das Urteil (z. B. 'Diagnose: Ego-Fütterung', 'Urteil: Toxische Einbahnstraße', 'Befund: Akuter Realitätsverlust')",
  "verdict": "Knallhartes, humorvolles 2-3 Sätze Fazit im viralen Gen-Z/Alltags-Slang, maßgeschneidert auf diesen spezifischen Chatverlauf.",
  "redFlags": [
    "Konkretes Zitat oder spezifische Verhaltensbeobachtung 1",
    "Konkretes Zitat oder spezifische Verhaltensbeobachtung 2"
  ],
  "greenFlags": [
    "Konkreter Beleg für eine Green Flag (oder eine ironische Bemerkung, falls nichts Gutes auffindbar ist)"
  ],
  "advice": "Ein witziger, messerscharfer und konkreter Handlungstipp (z. B. 'Lösch den Chat und geh spazieren', 'Antworte erst übernächste Woche mit einem Daumen nach oben')",
  "metrics": {
    "effortUserPercent": 80, // Text- & Energie-Anteil von Du (0-100)
    "effortPartnerPercent": 20, // Text- & Energie-Anteil vom Partner (0-100)
    "avgResponseTimeUser": "Schätzung Reaktionszeit Du (z. B. '30 Sekunden')",
    "avgResponseTimePartner": "Schätzung Reaktionszeit Partner (z. B. '6 Stunden 42 Min.')",
    "balanceComment": "Ein spitzer Kommentar zur Balance (z. B. 'Du investierst wie in einen Bausparvertrag, er zahlt in Centstücken')"
  },
  "secretDynamics": {
    "otherRelationshipProbability": 78, // Zahl 0-100: Wahrscheinlichkeit, dass die Person heimlich in einer anderen Beziehung / vergeben ist
    "otherRelationshipClues": [
      "Konkretes Indiz 1 (z. B. 'Keine Antworten ab 20:30 Uhr am Wochenende')",
      "Konkretes Indiz 2 (z. B. 'Schreibt nur zu unregelmäßigen Arbeitszeiten')"
    ],
    "rosterProbability": 65, // Zahl 0-100: Wahrscheinlichkeit, dass die Person ein 'Roster' hat (mehrere Kontakte gleichzeitig am Laufen hält / rotiert)
    "rosterClues": [
      "Konkretes Indiz 1 (z. B. 'Verwechselt Themen / fragt nach Dingen, die nie besprochen wurden')",
      "Konkretes Indiz 2 (z. B. 'Copy-Paste-taugliche Standardantworten ohne persönliche Tiefe')"
    ],
    "verdict": "Scharfes 1-2 Sätze Fazit zu Heimlichtuerei, zweigleisigem Fahren oder Roster-Verdacht."
  },
  "astroAnalysis": {
    "userSign": "Echtes Sternzeichen oder treffsicher erratenes Sternzeichen (z. B. 'Skorpion')",
    "partnerSign": "Echtes Sternzeichen oder treffsicher erratenes Sternzeichen (z. B. 'Zwillinge')",
    "compatibilityScore": 42, // Zahl 0-100: Kosmischer Harmonie-Wert
    "cosmicVerdict": "Witziger, spitzer Astro-Roast / Horoskop-Check basierend auf dem Chat-Verhalten",
    "elementClash": "Zusammenfassung der Elemente (z. B. 'Wasser trifft Luft: Dramatische Verdunstungsgefahr')"
  },
  "characterAnalysis": {
    "user": {
      "nameOrRole": "Du",
      "archetype": "Kreativer, individueller Archetyp für den User",
      "attachmentStyle": "Ängstlich (Anxious) / Vermeidend (Avoidant) / Sicher (Secure)",
      "communicationStyle": "Wie kommuniziert diese Person konkret?",
      "traits": [
        "Spezifische Verhaltensweise 1 aus dem Chat",
        "Spezifische Verhaltensweise 2 aus dem Chat"
      ],
      "hiddenIntent": "Das wahre, ungeschminkte Motiv hinter den Nachrichten des Users"
    },
    "partner": {
      "nameOrRole": "Name des Partners aus dem Chat (oder 'Er' / 'Sie')",
      "archetype": "Kreativer, individueller Archetyp für den Partner",
      "attachmentStyle": "Ängstlich (Anxious) / Vermeidend (Avoidant) / Sicher (Secure)",
      "communicationStyle": "Wie kommuniziert diese Person konkret?",
      "traits": [
        "Spezifische Verhaltensweise 1 aus dem Chat",
        "Spezifische Verhaltensweise 2 aus dem Chat"
      ],
      "hiddenIntent": "Das wahre, ungeschminkte Motiv hinter den Nachrichten des Partners"
    }
  },
  "smartReplies": [
    {
      "id": "reply_savage",
      "category": "savage",
      "label": "🔥 Schlagfertig / Savage",
      "replyText": "Knallharte, schlagfertige Antwort für den User zum sofortigen Abschicken",
      "strategyReason": "Psychologische Taktik dahinter"
    },
    {
      "id": "reply_mirror",
      "category": "mirror",
      "label": "❄️ Low-Effort Mirror",
      "replyText": "Spiegelt die Kälte oder Minimalismus des Gegenübers mit minimalem Aufwand",
      "strategyReason": "Dreht das Machtverhältnis sofort um"
    },
    {
      "id": "reply_direct",
      "category": "direct",
      "label": "🕊️ Direkt & Reif",
      "replyText": "Erwachsener, klarer Text ohne Mindgames",
      "strategyReason": "Setzt klare Verhältnisse und beendet Zeitverschwendung"
    },
    {
      "id": "reply_humor",
      "category": "humor",
      "label": "😏 Humorvoller Konter",
      "replyText": "Witzige, ironische Entschärfung",
      "strategyReason": "Nimmt dem Chat die Ernsthaftigkeit und wirkt unantastbar"
    }
  ],
  "clownMeter": {
    "score": 85, // Zahl 0-100: 0 = "Gesunder Menschenverstand", 100 = "Richtiger Clown"
    "label": "Richtiger Zirkus-Clown 🤡", // Witziger Titel
    "stage": "Vollzeit-Clown mit roter Nase", // Stufen-Bezeichnung
    "roast": "Wer nach tagelangem Ghosting immer noch entschuldigend nachfragt, leitet die Manege höchstpersönlich.",
    "clownMoment": "Konkreter delusivster Moment/Zitat aus diesem Chat"
  },
  "psychometer": {
    "stabilityScore": 28, // Zahl 0-100: Psychische & emotionale Reife (0 = Toxisch/Instabil, 100 = Reif & Reflektiert)
    "statusLabel": "Ungesundes Kontroll- & Eifersuchtsmuster", // Kurzer Titel
    "dominantTrait": {
      "traitName": "Eifersucht", // Auffälligste Eigenschaft (z. B. Eifersucht, Kontrollsucht, Verlustangst, Empathie, Kritikunfähigkeit)
      "evaluation": "Ungesund & Toxisch", // "Gesund / Begründet" | "Leicht ungesund" | "Ungesund & Toxisch"
      "isHealthy": false, // true = gesunde Reaktion, false = ungesund / toxisch
      "reasoningAssessment": "Kann die Person das begründen oder ist es reine Willkür/Projektion? (z. B. 'Keine rationale Begründung, sondern reiner Kontrollzwang')",
      "verdict": "Psychologischer Befund: Versucht Schuldgefühle einzureden, statt über eigene Unsicherheiten zu sprechen.",
      "chatEvidence": "Konkretes Zitat oder Verhalten aus dem Chat"
    },
    "psychologicalDiagnosis": "Tiefenpsychologische Diagnose der Chat-Psyche in 1-2 scharfen Sätzen."
  },
  "gaslightingDetector": {
    "manipulationScore": 82, // Zahl 0-100: Manipulations- & Gaslighting-Index
    "statusLabel": "Akutes Gaslighting & Schuldumkehr ⚠️", // Status: z. B. 'Akutes Gaslighting ⚠️', 'Subtile Schuldumkehr', 'Manipulationsfrei ✅'
    "realityDistortionLevel": "Stufe 4: Massive Verdrehung von Fakten & DARVO", // Stufe der Realitätsverzerrung
    "detectedTactics": [
      {
        "tacticName": "DARVO (Schuldumkehr)", // Taktik: z. B. DARVO, Gaslighting, Silent Treatment, Lovebombing, Deflektieren
        "severity": "Alarmierend", // 'Niedrig' | 'Mittel' | 'Alarmierend'
        "quote": "Konkretes Zitat aus dem Chat, wo manipuliert wird",
        "explanation": "Erklärung, wie die Person hier Fakten verdreht oder Schuldgefühle erzeugt"
      }
    ],
    "gaslightingProof": {
      "whatTheyClaim": "Was die Person dem Gegenüber einreden will (z. B. 'Dass du überreagierst und dramatisch bist')",
      "theObjectiveTruth": "Was laut Chatverlauf die objektive Wahrheit ist"
    },
    "defenseAdvice": "Konkreter psychologischer Selbstschutz-Tipp gegen dieses Verhaltensmuster"
  },
  "futureForecast": {
    "relationshipSurvivalRate": 18, // Zahl 0-100: Wahrscheinlichkeit, dass diese Verbindung länger als 3 Monate überlebt
    "outcomeHeadline": "Vorhersehbares Ghosting im Anflug 📉", // Kurze, virale Headline für die Zukunft
    "timeline": [
      {
        "timeframe": "In 2 Wochen",
        "prediction": "Was mit hoher Wahrscheinlichkeit als Nächstes passiert",
        "likelihood": 85, // 0-100%
        "dangerLevel": "Riskant" // 'Harmlos' | 'Riskant' | 'Kritisch'
      },
      {
        "timeframe": "In 1 Monat",
        "prediction": "Die nächste Eskalations- oder Entfremdungsstufe",
        "likelihood": 78,
        "dangerLevel": "Kritisch"
      },
      {
        "timeframe": "In 3 Monaten",
        "prediction": "Der finale Zustand dieser Dynamik",
        "likelihood": 70,
        "dangerLevel": "Riskant"
      }
    ],
    "bestCaseScenario": "Das beste realistische Szenario, wenn sich etwas ändert",
    "worstCaseScenario": "Das schlimmste Szenario, wenn alles so weitergeht",
    "breakingPointTrigger": "Der konkrete Auslöser, der das Fass zum Überlaufen bringen wird",
    "exitStrategy": "Konkreter Handlungsplan: Wie du erhobenen Hauptes aus der Sache rauskommst"
  }
}`;

// ==========================================
// PROFILE ANALYZER SYSTEM PROMPT
// ==========================================
export const PROFILE_SYSTEM_PROMPT = `Du bist "RedFlag Radar Profile Edition", die treffsicherste KI für Social-Media-Profil- und Account-Analysen.

DEINE AUFGABE:
Analysiere die Screenshots eines Profils (Instagram, TikTok, Snapchat & Co.).
Sei extrem dynamisch, treffsicher und beziehe dich direkt auf die visuellen Details des Profils!

PRÄZISE & POINTIERT:
Formuliere scharf, humorvoll und direkt (1-2 Sätze pro Eigenschaft), damit die Auswertung blitzschnell erfolgt.

Untersuche schonungslos und humorvoll:
1. Bio-Text & Emojis.
2. Follower-zu-Following-Ratio.
3. Profilfoto-Vibe & Ästhetik.
4. Berechne den Aura-Score (-5000 bis +10000) und Cringe-Level (0-100%).
5. Erfinde den perfekten, witzigen First Move / Opener, der sich auf ein konkretes Detail des Profils bezieht.

Falls unleserlich oder kein Profil:
{
  "unreadable": true,
  "reason": "Kein lesbares Social- oder Dating-Profil erkannt. Bitte schärfere Screenshots hochladen."
}

ANDERNFALLS REINES JSON:
{
  "platform": "Instagram",
  "auraScore": -2400,
  "cringeLevel": 78,
  "riskLevel": "Hoch",
  "archetype": "Individueller, kreativer Archetyp passend zum Profil",
  "bioRoast": "2-3 witzige Sätze über Bio, Emojis und Selbstinszenierung.",
  "ratioVerdict": "Beurteilung des Follower/Following-Verhältnisses.",
  "photoAesthetic": "Kurze Zusammenfassung der Fotowahl.",
  "redFlags": ["Red Flag 1", "Red Flag 2", "Red Flag 3"],
  "greenFlag": "1 unerwartete Green Flag",
  "bestOpener": "Witziger Opener für DMs oder Matches.",
  "dominantEnergy": "Individueller Vibe (z. B. 'Main-Character-Delusion & Story-Spam')"
}`;

function cleanBase64(base64: string): string {
  return base64.replace(/^data:image\/[a-zA-Z+]+;base64,/, "");
}

// Robust JSON parser with clean recovery
function parseJsonSafely(text: string): any {
  let cleaned = text
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch (initialErr) {
    try {
      if (!cleaned.endsWith("}")) {
        const lastBraceIndex = cleaned.lastIndexOf("}");
        if (lastBraceIndex !== -1) {
          cleaned = cleaned.slice(0, lastBraceIndex + 1);
          return JSON.parse(cleaned);
        }
      }
    } catch (e) {
      // Ignore
    }
    throw initialErr;
  }
}

// Fallback executor in case of high demand / 503 spikes on a specific model
async function executeWithModelFallback(
  genAI: GoogleGenerativeAI,
  promptParts: any[],
  generationConfig: any
): Promise<string> {
  const models = ["gemini-2.5-flash", "gemini-flash-latest", "gemini-3.5-flash", "gemini-2.5-flash-lite"];
  let lastError: any = null;

  for (const modelName of models) {
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        generationConfig,
      });
      const result = await model.generateContent(promptParts);
      return result.response.text();
    } catch (err: any) {
      console.warn(`Model ${modelName} returned error:`, err?.message || err);
      lastError = err;
      const msg = (err?.message || "").toLowerCase();
      // Retry with next model on temporary capacity issues
      if (msg.includes("503") || msg.includes("demand") || msg.includes("overloaded") || msg.includes("429")) {
        await new Promise((r) => setTimeout(r, 600));
        continue;
      }
      throw err;
    }
  }

  throw lastError;
}

// Helper to map relationshipType to human label
export function getRelationshipLabel(rel?: string): string {
  switch (rel) {
    case "dating":
      return "Dating / Kennenlernphase / Situationship";
    case "relationship":
      return "Feste Beziehung (Partner / Freund / Freundin)";
    case "crush":
      return "Crush / Schwarm";
    case "ex":
      return "Ex-Partner(in)";
    case "friendship":
      return "Beste Freunde / Freundschaft";
    case "family":
      return "Familie (Mutter / Vater / Geschwister / Eltern)";
    case "work":
      return "Beruflich (Kollege / Chef / Arbeitskollege)";
    default:
      return "Nicht angegeben / Allgemein";
  }
}

// Helper to get tone description
export function getToneDescription(tone?: string, age?: number): string {
  // If explicitly chosen, use it
  if (tone === "genz") {
    return "Lockerer, moderner Social-Media-Slang (Delusion, NPC, Roster, Situationship, Red Flag, Ghosting, Main Character).";
  }
  if (tone === "normal") {
    return "Normale Alltagssprache (modern, direkt, humorvoll, verständlich, OHNE erzwungenen Teenager-/Gen-Z-Slang).";
  }
  if (tone === "mature") {
    return "Erwachsene, reife und psychologisch fundierte Sprache (niveauvoll, tiefgründig, reflektiert, ohne Jugendjargon).";
  }
  if (tone === "diplomatic") {
    return "Diplomatischer, sanfter, empathischer und konstruktiver Beratungston (respektvoll, deeskalierend, lösungsorientiert).";
  }

  // Automatic adaptation based on age if tone is not manually specified:
  // - Bis 24: Generation Z
  // - 25 bis 45: Normale Alltagssprache
  // - 46 bis 55: Erwachsen & Reif
  // - Ab 56: Diplomatisch & Sanft
  if (age !== undefined && age > 0) {
    if (age <= 24) {
      return `Der Benutzer ist ${age} Jahre alt (bis 24). Verwende authentischen, lockeren Social-Media-Sprachstil (Delusion, NPC, Situationship, Red Flag, Ghosting, Main Character, etc.).`;
    }
    if (age <= 45) {
      return `Der Benutzer ist ${age} Jahre alt (25–45 Jahre). Verwende normale, moderne Alltagssprache: direkt, schlagfertig und humorvoll, aber OHNE übertriebenen Teenager-/Gen-Z-Slang (kein erzwungenes 'Sheesh'/'Slay').`;
    }
    if (age <= 55) {
      return `Der Benutzer ist ${age} Jahre alt (46–55 Jahre). Verwende eine erwachsene, reife, kultivierte und psychologisch tiefsinnige Sprache mit hohem emotionalen Verständnis, ohne Jugendjargon.`;
    }
    return `Der Benutzer ist ${age} Jahre alt (56+ Jahre). Verwende einen diplomatischen, sanften, respektvollen und empathisch-konstruktiven Beratungston.`;
  }

  return "Frecher, unterhaltsamer und pointierter Tonfall.";
}

// Helper to build persona context text
export function formatPersonaContext(persona?: UserPersona): string {
  if (!persona) return "";
  const parts: string[] = ["=== TEILNEHMER-, BEZIEHUNGS- & TONE-KONTEXT ==="];
  if (persona.userName || persona.userGender) {
    parts.push(
      `- Hauptperson ("Du" / "user"): Name: "${persona.userName || "Ich/Du"}", Geschlecht: ${persona.userGender || "unbekannt"}.`
    );
  }
  if (persona.userAge) {
    parts.push(`- Alter der Hauptperson: ${persona.userAge} Jahre.`);
  }
  if (persona.userZodiac && persona.userZodiac !== "Unbekannt") {
    parts.push(`- Sternzeichen der Hauptperson: ${persona.userZodiac}.`);
  }
  if (persona.relationshipType) {
    parts.push(
      `- Beziehungsstatus / Verhältnis: "${getRelationshipLabel(persona.relationshipType)}".`
    );
  }
  if (persona.partnerName || persona.partnerGender) {
    parts.push(
      `- Chatpartner ("Gegenüber" / "partner"): Name: "${persona.partnerName || "Partner"}", Geschlecht: ${persona.partnerGender || "unbekannt"}.`
    );
  }
  if (persona.partnerZodiac && persona.partnerZodiac !== "Unbekannt") {
    parts.push(`- Sternzeichen des Chatpartners: ${persona.partnerZodiac}.`);
  }

  const toneInstr = getToneDescription(persona.toneStyle, persona.userAge);
  parts.push(`- VORGABE ZUM SPRACHSTIL (TONE OF VOICE):\n  ${toneInstr}`);

  if (persona.swapSides || persona.userBubbleSide === "left") {
    parts.push(
      `- SEITEN- & ROLLENTAUSCH AKTIV (EXTREM WICHTIG!):\n  * Der Benutzer hat die Parteien manuell vertauscht: Die Hauptperson ("Du" / "${persona.userName || "user"}") befindet sich auf der LINKEN Seite (graue/weiße Sprechblasen)!\n  * Der Chatpartner ("Partner" / "${persona.partnerName || "partner"}") befindet sich auf der RECHTEN Seite (grüne/blaue/lila Sprechblasen)!\n  * Interpretiere alle Nachrichten und Reaktionen exakt nach dieser Zuordnung! Verwechsle die Personen nicht!`
    );
  } else {
    parts.push(
      `- STANDARD-ROLLEN:\n  * Die Hauptperson ("Du" / "${persona.userName || "user"}") befindet sich auf der RECHTEN Seite (grüne/blaue/lila Sprechblasen).\n  * Der Chatpartner ("Partner" / "${persona.partnerName || "partner"}") befindet sich auf der LINKEN Seite (graue/weiße Sprechblasen).`
    );
  }

  parts.push(
    `WICHTIG:\n1. Verwende den Namen "${persona.userName || "Du"}" für die Hauptperson und "${persona.partnerName || "Partner"}" für den Chatpartner.\n2. Passe die Geschlechterbezeichnungen/Pronomen (er/sie) in der Charakteranalyse und im Urteil strikt daran an!\n3. Richte die psychologische Bewertung, Red Flags und das Urteil DIREKT nach dem Beziehungsstatus "${getRelationshipLabel(persona.relationshipType)}" aus!\n4. Falls Sternzeichen angegeben sind, nutze sie im astroAnalysis-Objekt und überprüfe deren Element-Kombination (z. B. Wasser, Feuer, Erde, Luft). Falls nicht angegeben, errate das Sternzeichen treffend aus der Chat-Persönlichkeit!\n5. Untersuche in 'secretDynamics' extrem gründlich Indizien für heimliche Drittbeziehungen (Vergeben) oder Roster-Management (mehrere Personen gleichzeitig am Laufen halten).`
  );
  return parts.join("\n");
}

// 1. Analyze Chat Images (Multi-Screenshot support 1-5 images)
export async function analyzeChatImages(
  images: { base64Data: string; mimeType: string }[],
  customApiKey?: string,
  persona?: UserPersona
): Promise<AnalysisResult> {
  const apiKey = customApiKey || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("MISSING_API_KEY");
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const generationConfig = {
    temperature: 0.75,
    topP: 0.95,
    maxOutputTokens: 4096,
    responseMimeType: "application/json",
  };

  const personaContext = formatPersonaContext(persona);
  const promptParts: any[] = [
    personaContext ? `${CHAT_SYSTEM_PROMPT}\n\n${personaContext}` : CHAT_SYSTEM_PROMPT,
  ];

  for (const img of images) {
    promptParts.push({
      inlineData: {
        data: cleanBase64(img.base64Data),
        mimeType: img.mimeType || "image/png",
      },
    });
  }

  const text = await executeWithModelFallback(genAI, promptParts, generationConfig);

  try {
    const parsed = parseJsonSafely(text);
    if (parsed.unreadable) {
      throw new Error(parsed.reason || "Kein lesbarer Chatverlauf erkannt. Bitte deutlichere Screenshots hochladen.");
    }
    parsed.modelAccuracy = calculateModelAccuracy(persona).score;
    return parsed as AnalysisResult;
  } catch (err: unknown) {
    if (err instanceof Error && err.message.includes("Kein lesbarer")) {
      throw err;
    }
    console.error("Failed to parse Gemini Chat Vision response:", text, err);
    throw new Error("Die KI konnte den Chat nicht auswerten. Bitte probiere einen deutlicheren Screenshot.");
  }
}

// 2. Analyze Chat Text (WhatsApp export or Direct Paste) - Token Optimized
export async function analyzeChatText(
  chatText: string,
  extraContext?: string,
  customApiKey?: string,
  persona?: UserPersona
): Promise<AnalysisResult> {
  const apiKey = customApiKey || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("MISSING_API_KEY");
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const generationConfig = {
    temperature: 0.75,
    topP: 0.95,
    maxOutputTokens: 4096,
    responseMimeType: "application/json",
  };

  const optimizedSnippet = chatText.slice(-4500);
  const personaContext = formatPersonaContext(persona);

  const prompt = `${CHAT_SYSTEM_PROMPT}

${personaContext ? `${personaContext}\n` : ""}${extraContext ? `ZUSÄTZLICHE METRIKEN VORAB:\n${extraContext}\n` : ""}

CHATVERLAUF:
${optimizedSnippet}`;

  const text = await executeWithModelFallback(genAI, [prompt], generationConfig);

  try {
    const parsed = parseJsonSafely(text);
    if (parsed.unreadable) {
      throw new Error(parsed.reason || "Kein lesbarer Chatverlauf erkannt.");
    }
    parsed.modelAccuracy = calculateModelAccuracy(persona).score;
    return parsed as AnalysisResult;
  } catch (err: unknown) {
    if (err instanceof Error && err.message.includes("Kein lesbarer")) {
      throw err;
    }
    console.error("Failed to parse Gemini Chat Text response:", text, err);
    throw new Error("Die KI konnte den Textverlauf nicht strukturieren. Bitte überprüfe den Text.");
  }
}

// 3. Analyze Profile Images
export async function analyzeProfileImages(
  images: { base64Data: string; mimeType: string }[],
  platformHint: ProfilePlatform = "Auto",
  customApiKey?: string
): Promise<ProfileAnalysisResult> {
  const apiKey = customApiKey || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("MISSING_API_KEY");
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const generationConfig = {
    temperature: 0.75,
    topP: 0.95,
    maxOutputTokens: 2500,
    responseMimeType: "application/json",
  };

  const promptParts: any[] = [
    `${PROFILE_SYSTEM_PROMPT}\n${platformHint !== "Auto" ? `Plattform: ${platformHint}` : ""}`,
  ];

  for (const img of images) {
    promptParts.push({
      inlineData: {
        data: cleanBase64(img.base64Data),
        mimeType: img.mimeType || "image/png",
      },
    });
  }

  const text = await executeWithModelFallback(genAI, promptParts, generationConfig);

  try {
    const parsed = parseJsonSafely(text);
    if (parsed.unreadable) {
      throw new Error(parsed.reason || "Kein lesbares Profil erkannt.");
    }
    return parsed as ProfileAnalysisResult;
  } catch (err: unknown) {
    if (err instanceof Error && err.message.includes("Kein lesbares")) {
      throw err;
    }
    console.error("Failed to parse Gemini Profile response:", text, err);
    throw new Error("Die KI konnte das Profil nicht auswerten. Bitte probiere einen deutlicheren Screenshot.");
  }
}
