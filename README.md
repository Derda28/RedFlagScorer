# 🚩 RedFlag Radar (`RedFlagScorer`)

> **Die psychologische KI-Chat- & Beziehungsanalyse.**  
> Erkenne Warnsignale, Absichten & Ungleichgewichte in Chatverläufen und Social-Media-Profilen — blitzschnell, datenschutzkonform und objektiv analysiert mit Google Gemini 2.5 Flash.

🌐 **Live-Web-App**: [https://testapp-c1f6a.web.app](https://testapp-c1f6a.web.app)

---

## ⚡ Key Features

- **📱 Multimodal Chat-Analyzer (1–5 Screenshots, WhatsApp Export & Direkt-Text)**:
  - Lädt bis zu 5 Chat-Screenshots gleichzeitig hoch (WhatsApp, Instagram, Snapchat, iMessage etc.).
  - Unterstützt native `.txt` & `.zip` WhatsApp-Chat-Exporte inklusive Medien-Filterung und Metriken-Vorab-Berechnung.
  - Mit interaktiver **WhatsApp-Vorschau & Parteientausch** („Wer hat was geschrieben?“) zur 100% verlässlichen Rollenprüfung vor dem Start.
- **📸 Profile Radar (Instagram, TikTok, Snapchat)**:
  - Scannt 1–2 Screenshots von Profilen auf Gesamteindruck, Authentizität, Red & Green Flags.
  - Liefert maßgeschneiderte, unpeinliche Gesprächseinstiege & Opener.
- **🎯 Dynamische Modell-Treffsicherheit (0–99%)**:
  - Berechnet live die statistische Vorhersagegenauigkeit basierend auf den vom Benutzer angegebenen Parametern (Beziehungsstatus, Geschlecht, Name, Alter, Sternzeichen).
- **🗣️ Altersangepasste Tonalität**:
  - Bis 24 Jahre: Jugendsprache & Social Media
  - 25 bis 45 Jahre: Alltagssprache (modern, direkt, humorvoll)
  - 46 bis 55 Jahre: Erwachsen & Reif (psychologisch fundiert)
  - Ab 56 Jahre: Diplomatisch & Sanft (empathisch, deeskalierend)
- **⚡ Client-Side Image Compression**:
  - Komprimiert Smartphone-Screenshots (oft 5–10 MB) direkt im Browser per Canvas auf ca. 150 KB.
  - Reduziert Upload-Zeiten von 15+ Sekunden auf wenige Millisekunden und beschleunigt Gemini Vision erheblich.
- **🔒 Zero-Storage Privacy**:
  - Alle hochgeladenen Chats und Bilder werden ausschließlich im flüchtigen RAM verarbeitet und zu keinem Zeitpunkt in Datenbanken gespeichert.

---

## 🤖 Für Entwickler & KI-Agenten

Arbeitest du mit KI-Agenten (Antigravity, Cursor, Claude Code, Copilot) an diesem Repository?  
Bitte lies unbedingt die [**AGENTS.md**](AGENTS.md) durch. Sie enthält:
- Die Aufteilung der 4 Codebasis-Zonen zur Kollisionsvermeidung
- Die Regeln für Branching (`feat/agent-...`)
- Den Type-Contract-First Workflow (`types/index.ts`)
- Sicherheits- & Performance-Richtlinien

---

## 🛠️ Lokale Entwicklung

### Voraussetzungen
- Node.js 18+ (oder 20+)
- Google Gemini API Key ([Google AI Studio](https://aistudio.google.com/))

### Installation
```bash
# Repository klonen
git clone https://github.com/Derda28/RedFlagScorer.git
cd RedFlagScorer

# Abhängigkeiten installieren
npm install

# Umgebungsvariablen einrichten
cp .env.example .env.local
# Füge deinen GEMINI_API_KEY in .env.local ein

# Lokalen Entwicklungsserver starten
npm run dev
```
Öffne [http://localhost:3000](http://localhost:3000) im Browser.

### Produktions-Build
```bash
npm run build
npm run start
```

---

## ☁️ Deployment (Google Cloud & Firebase Hosting)

Das Projekt wird auf Firebase Hosting mit Next.js Webframeworks und Google Cloud Functions (2nd Gen, Node.js 24) betrieben:
```powershell
$env:FIREBASE_CLI_EXPERIMENTS="webframeworks"
node node_modules/firebase-tools/lib/bin/firebase.js deploy --only hosting --project testapp-c1f6a --force
```

---

## 📄 Lizenz & Datenschutz

Entwickelt für vertrauliche, datenschutzfreundliche KI-Auswertungen.
