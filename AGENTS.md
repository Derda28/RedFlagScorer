# 🤖 AGENTS.md — Leitfaden für KI-Agenten & Multi-Agent-Entwicklung

Willkommen im Repository von **RedFlag Radar** (`RedFlagScorer`)!  
Dieses Dokument dient als verbindliche Arbeitsanweisung und Architektur-Referenz für alle autonomen KI-Agenten (Antigravity, Cursor, Claude Code, GitHub Copilot etc.), die parallel oder sequentiell an diesem Projekt arbeiten.

---

## 🎯 1. Vision & Tech-Stack

**RedFlag Radar** ist eine moderne Web-Applikation zur psychologischen Analyse von Chatverläufen (WhatsApp, Instagram, Snapchat etc.) und Social-Media-Profilen (Instagram, TikTok, Snapchat) mittels Google Gemini 2.5 Flash.

- **Framework**: Next.js 14 (App Router)
- **Sprache**: TypeScript (Strict Mode)
- **Styling**: Tailwind CSS & Lucide Icons
- **AI-Engine**: `@google/generative-ai` (Gemini 2.5 Flash mit Fallback-Kette)
- **Deployment**: Google Cloud Run & Firebase Hosting (Webframeworks, 2nd Gen Cloud Functions)
- **Live-URL**: https://testapp-c1f6a.web.app

---

## 🧱 2. Architektur & Codebasis-Zonen

Um Konflikte zwischen verschiedenen Agenten zu vermeiden (*Code collision prevention*), ist die Codebasis in 4 strikte Domänen unterteilt:

```
RedFlagScorer/
├── app/                  # Zone 4: Routing & Serverless API Routes
│   ├── api/analyze/      # Chat-Text & Screenshot Analyse API
│   ├── api/analyze-profile/ # Profile Analyse API
│   ├── api/generate-reply/  # KI Smart-Replies Generator API
│   ├── globals.css       # Zentrales Styling & dezente Dark-Mode Themes
│   ├── layout.tsx        # HTML Root & Meta-Tags
│   ├── page.tsx          # Haupt-Orchestrierung (State-Machine)
│   └── middleware.ts     # HTTP Basic Auth Schutz (Passwort-Schutz)
├── components/           # Zone 3: Isolierte Feature-Views & UI Modals
│   ├── ChatAnalyzerView.tsx    # Chat-Upload, Tabs & Vorbereitung
│   ├── ProfileAnalyzerView.tsx # Profil-Upload (Instagram, TikTok, Snap)
│   ├── PersonaSelector.tsx     # Wer bist du? Rollen, Geschlecht, Alter
│   ├── ResultCard.tsx          # Auswertung Chat & Visualisierung
│   ├── ProfileResultCard.tsx   # Auswertung Profil & Opener
│   ├── ChatPreviewModal.tsx    # WhatsApp-Vorschau & Parteientausch
│   ├── SettingsModal.tsx       # Tonalität, Alter & Custom API Key
│   └── TutorialModal.tsx       # Schritt-für-Schritt Guide
├── lib/                  # Zone 1: Pure Business Logic & AI Services
│   ├── gemini.ts         # Gemini API Integration, Prompts & Fallbacks
│   ├── imageCompressor.ts # Client-seitige Canvas-Bildkomprimierung
│   ├── accuracy.ts       # Modell-Treffsicherheits-Berechnung (0-99%)
│   ├── whatsappParser.ts # WhatsApp .txt / .zip Parser & Extraktion
│   ├── presets.ts        # 1-Click Demo-Chats & Demo-Profile
│   ├── history.ts        # Lokale Speicher-Verwaltung (RAM / LocalStorage)
│   └── clownAndPsychometer.ts # Psychologische Metriken & Visualisierung
└── types/                # Zone 2: Vertragsschnittstelle (Single Source of Truth)
    └── index.ts          # Alle TypeScript Interfaces & Type Definitions
```

---

## ⚠️ 3. Goldene Regeln für Agenten (Kollisionsschutz)

### Regel 1: Type-Contract First (`types/index.ts`)
- Ändere niemals bestehende Typdefinitionen (`AnalysisResult`, `UserPersona`, etc.) ohne Abwärtskompatibilität!
- Wenn du ein neues Feature entwickelst, das neue Datenfelder benötigt:
  1. Ergänze die Typen in `types/index.ts` als optional (`field?: Type`).
  2. Passe den Schema-Prompt in `lib/gemini.ts` an.
  3. Implementiere die UI im zugehörigen Komponenten-Ordner.

### Regel 2: Feature-Isolierung & Komponenten-Grenzen
- **Agent A (Chat-Features)** arbeitet in `components/ChatAnalyzerView.tsx` und `app/api/analyze/route.ts`.
- **Agent B (Profile-Features)** arbeitet in `components/ProfileAnalyzerView.tsx` und `app/api/analyze-profile/route.ts`.
- **Agent C (Metriken/Astro/Dynamics)** arbeitet in `lib/` und `types/index.ts`.
- **Gemeinsame Modals & Shared State**: `app/page.tsx` orchestriert den Hauptzustand (`idle` -> `scanning` -> `result` -> `error`). Vermeide es, unbedacht State-Logik in Unterkomponenten zu duplizieren.

### Regel 3: Performance & Ladezeit-Garantie („Ergebnis darf nicht hängen“)
- **Client-Side Image Compression ist Pflicht**: Verwende für jeden Bild-Upload (Screenshots) immer die Funktion `compressScreenshot` aus `lib/imageCompressor.ts`. Lade niemals unkomprimierte 8MB-Screenshots an die API hoch!
- **Token-Limits in Gemini**:
  - `maxOutputTokens` darf in `lib/gemini.ts` nicht über `4096` liegen.
  - Formuliere Prompts immer mit der Anweisung *„Präzise, scharf und ohne Füllwörter (1–2 Sätze pro Feld)“*.
- **Standard-Modell**: Immer `gemini-2.5-flash` als erste Wahl verwenden.

### Regel 4: Sprachstil & Benutzeroberfläche
- **Kein cringe/erzwungener Teenager-Slang** auf der Startseite.
- **Geschlechter-Auswahl**: Immer `👩 Frau`, `👨 Mann`, `✨ Divers`.
- **Unterstützte Plattformen**: WhatsApp, Instagram, Snapchat, TikTok (kein Tinder!).
- **Altersgerechte Tonalität**:
  - Bis 24 Jahre: Jugendsprache & Social Media
  - 25 bis 45 Jahre: Alltagssprache (modern, direkt, humorvoll)
  - 46 bis 55 Jahre: Reif & Psychologisch fundiert
  - Ab 56 Jahre: Diplomatisch & Sanft

### Regel 5: Secrets & Datenschutz
- **Niemals Secrets committen!** Prüfe stets vor jedem Git-Commit, dass keine `.env`, `.env.local` oder API-Keys im Staging landen.
- **RAM-Only Privacy**: Chats und Profilbilder werden ausschließlich im flüchtigen RAM verarbeitet und zu keinem Zeitpunkt in einer externen Datenbank gespeichert.

---

## 🌿 4. Git- & Branch-Workflow für Agenten

Damit mehrere Agenten sauber parallel arbeiten können:

1. **Branch pro Feature**:
   `git checkout -b feat/agent-<kurze-beschreibung>`
2. **Atomare Commits mit klaren Nachrichten**:
   `git commit -m "feat(profile): add snapchat story analyzer support"`
3. **Build-Test vor jedem Push/Merge (PFLICHT)**:
   `npm run build`
   *Wenn `npm run build` fehlschlägt, darf der Code unter keinen Umständen gepusht oder gemergt werden!*

---

## 🛠️ 5. Lokale Entwicklung & Testing

```bash
# Abhängigkeiten installieren
npm install

# Entwicklungsserver starten (Port 3000)
npm run dev

# Produktions-Build testen
npm run build
```

---

## 🚀 6. Google Cloud Deployment

Das Projekt wird auf Firebase Hosting / Google Cloud Functions mit Node.js 24 bereitgestellt:
```powershell
$env:FIREBASE_CLI_EXPERIMENTS="webframeworks"
node node_modules/firebase-tools/lib/bin/firebase.js deploy --only hosting --project testapp-c1f6a --force
```
