"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  HelpCircle,
  ShieldCheck,
  Zap,
  Cpu,
  Lock,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  MessageSquare,
  User,
  Compass,
  Eye,
  SlidersHorizontal,
  Flame,
  Check,
  Target,
  MessageSquareQuote,
  ShieldAlert,
  Hourglass,
  ArrowLeftRight,
} from "lucide-react";

interface TutorialModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const STEPS = [
  {
    id: "privacy_gemini",
    badge: "100% Sicher & Flüchtig",
    badgeColor: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400",
    title: "Datenschutz & Gemini KI-Power",
    subtitle: "Deine Privatsphäre ist bei uns heilig. Keine Speicherung, kein Daten-Logging.",
    icon: ShieldCheck,
    iconColor: "text-emerald-400 bg-emerald-500/20 border-emerald-500/30",
    highlights: [
      {
        icon: Lock,
        title: "Reine RAM-Verarbeitung (Zero Storage)",
        desc: "Alle Screenshots und Texte werden ausschließlich im flüchtigen Arbeitsspeicher (RAM) analysiert und direkt danach restlos vernichtet. Es gibt keine Datenbank.",
      },
      {
        icon: Cpu,
        title: "High-End Google Gemini Modell",
        desc: "Als Analyse-Kern nutzen wir Google Gemini 2.5 / 3.5 Flash Vision. Das multimodale Vision-Modell erkennt selbst kleinste Zeitabstände, Emojis, Untertöne und Schreibweisen sekundenschnell.",
      },
      {
        icon: ShieldCheck,
        title: "Voll anonymisiert",
        desc: "Niemand außer dir sieht deine Auswertungen. Du entscheidest selbst, ob du das Ergebnis als Story-Bild herunterlädst oder teilst.",
      },
    ],
  },
  {
    id: "modes_and_persona",
    badge: "Die 2 Modi & Deine Rolle",
    badgeColor: "bg-pink-500/10 border-pink-500/20 text-pink-400",
    title: "Zwei Modi & Smarte Zuordnung",
    subtitle: "Präzise Analysen für Chats und Social-Media-Profile.",
    icon: MessageSquare,
    iconColor: "text-pink-400 bg-pink-500/20 border-pink-500/30",
    highlights: [
      {
        icon: MessageSquare,
        title: "Chat Analyzer (WhatsApp, Instagram, Snapchat & Co.)",
        desc: "Lade 1–5 Screenshots hoch, nutze den WhatsApp-Export (.txt/.zip) oder füge kopierten Text direkt ein.",
      },
      {
        icon: User,
        title: "Wer bist du? (Geschlecht, Name & Alter)",
        desc: "Wähle am Anfang dein Geschlecht und deinen Namen. Die KI erkennt so sofort, wer du bist (z. B. grüne/rechte Sprechblasen) und wer dein Chatpartner ist.",
      },
      {
        icon: Target,
        title: "🎯 Live Modell-Richtigkeit (Präzision in %)",
        desc: "Je mehr Fragen du beantwortest (Beziehungsstatus, Geschlecht, Name, Alter, Sternzeichen), desto höher steigt die berechnete Modell-Treffsicherheit (bis zu 99%)!",
      },
      {
        icon: Flame,
        title: "Profile Analyzer (Instagram, TikTok, Snapchat)",
        desc: "Scanne Profile auf Gesamteindruck, Authentizität, Auffälligkeiten und erhalte den perfekten ersten Opener / Gesprächseinstieg.",
      },
    ],
  },
  {
    id: "relationship_and_tone",
    badge: "Kontext & Sprache",
    badgeColor: "bg-amber-500/10 border-amber-500/20 text-amber-400",
    title: "Beziehungsstatus & KI-Sprachstil",
    subtitle: "Keine generischen Schablonen, sondern maßgeschneiderte Dynamiken.",
    icon: SlidersHorizontal,
    iconColor: "text-amber-400 bg-amber-500/20 border-amber-500/30",
    highlights: [
      {
        icon: HeartCrackIcon,
        title: "Beziehungs-Verbindung wählen",
        desc: "Egal ob Dating/Situationship, feste Beziehung, Ex-Partner, beste Freunde oder Familie (Mama/Papa): Die KI bewertet den Chat passend – bei Eltern kein Dating-Roast, sondern Guilt-Trip-Checks!",
      },
      {
        icon: SlidersHorizontal,
        title: "Automatischer & Manueller Sprachstil",
        desc: "Gibst du dein Alter ein (z. B. 35+), spricht die KI automatisch ganz normal mit dir (ohne Jugendsprache). Du kannst den Ton jederzeit in den Einstellungen manuell festlegen.",
      },
      {
        icon: Compass,
        title: "Astro-Check (Sternzeichen)",
        desc: "Wähle dein Sternzeichen und das des Partners für einen kosmischen Harmonie-Check und Elementar-Clash (Wasser, Feuer, Luft, Erde).",
      },
      {
        icon: ArrowLeftRight,
        title: "Chat-Vorschau & Parteien tauschen",
        desc: "Beim Import siehst du den Chat im WhatsApp-Design zur Kontrolle: Sind die Seiten vertauscht? Mit 1 Klick kannst du die Parteien tauschen, damit 'Du' und der 'Partner' immer 100% stimmen!",
      },
    ],
  },
  {
    id: "results_and_secrets",
    badge: "Die Auswertungs-Karten",
    badgeColor: "bg-purple-500/10 border-purple-500/20 text-purple-400",
    title: "4 Deep-Dive Story-Karten",
    subtitle: "Fertig aufbereitet im 9:16-Format für TikTok & Instagram Stories.",
    icon: Sparkles,
    iconColor: "text-purple-400 bg-purple-500/20 border-purple-500/30",
    highlights: [
      {
        icon: Flame,
        title: "🚩 Scores & 🤡 Clown-o-Meter",
        desc: "Red Flag Index und das Clown-o-Meter von 0 (Gesunder Menschenverstand 🧠) bis 100 (Richtiger Zirkus-Clown 🤡) inklusive größtem Clown-Moment!",
      },
      {
        icon: Hourglass,
        title: "🔮 Zukunftsprognose & Zeitstrahl (Orakel)",
        desc: "Berechnet die Überlebenschance eurer Verbindung (z. B. 15%), zeigt was in 2 Wochen, 1 Monat & 3 Monaten passiert, plus Best/Worst Case und die Exit-Strategie!",
      },
      {
        icon: ShieldAlert,
        title: "🎭 Gaslighting & Manipulation Detector",
        desc: "Entlarvt subtile Manipulation, DARVO (Schuldumkehr), Silent Treatment und stellt 'Was dir eingeredet wird' der objektiven Realität gegenüber!",
      },
      {
        icon: Eye,
        title: "🕵️ Geheimes (Andere Beziehung & Roster-Radar)",
        desc: "Entlarvt Wahrscheinlichkeiten und handfeste Indizien, ob die Person heimlich vergeben ist oder mehrere Kontakte gleichzeitig 'am Laufen' hat.",
      },
      {
        icon: User,
        title: "🧠 Psychometer & Tiefenanalyse (Gesund vs. Ungesund)",
        desc: "Bewertet die Psyche: Ist das Verhalten (z. B. Eifersucht, Kontrollsucht) gesund und begründet oder toxisch und manipulativ? Inklusive Stabilitäts-Score und Archetypen!",
      },
      {
        icon: MessageSquareQuote,
        title: "💬 Was soll ich antworten? (Smart Reply Generator)",
        desc: "Erhalte auf Knopfdruck 4 maßgeschneiderte Konter (Savage, Low-Effort Mirror, Klartext, Humor) – mit 1 Klick automatisch in die Zwischenablage kopiert!",
      },
    ],
  },
];

function HeartCrackIcon(props: any) {
  return <HeartCrack className={props.className || "w-4 h-4"} />;
}

import { HeartCrack } from "lucide-react";

export const TutorialModal: React.FC<TutorialModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [currentStep, setCurrentStep] = useState(0);

  if (!isOpen) return null;

  const step = STEPS[currentStep];
  const isLast = currentStep === STEPS.length - 1;

  const handleNext = () => {
    if (isLast) {
      onClose();
    } else {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    setCurrentStep((prev) => Math.max(0, prev - 1));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-lg bg-[#121218] border border-white/15 rounded-3xl p-6 sm:p-7 shadow-2xl shadow-pink-500/10 flex flex-col justify-between max-h-[92vh] overflow-y-auto">
        {/* Top Header */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <span
              className={`text-[10px] font-mono uppercase tracking-widest px-2.5 py-1 rounded-full border ${step.badgeColor} font-bold`}
            >
              {step.badge}
            </span>

            <button
              onClick={onClose}
              className="p-1.5 rounded-full text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
              title="Tutorial schließen"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Step Title & Icon */}
          <div className="flex items-start gap-3.5 mb-5">
            <div
              className={`w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 ${step.iconColor}`}
            >
              <step.icon className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-white leading-tight">
                {step.title}
              </h2>
              <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                {step.subtitle}
              </p>
            </div>
          </div>

          {/* Step Content: Highlights List */}
          <div className="space-y-3 mb-6">
            {step.highlights.map((item, idx) => {
              const ItemIcon = item.icon;
              return (
                <div
                  key={idx}
                  className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 flex items-start gap-3 hover:border-white/20 transition-all"
                >
                  <div className="p-2 rounded-xl bg-black/40 border border-white/10 text-pink-400 shrink-0 mt-0.5">
                    <ItemIcon className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white mb-0.5">
                      {item.title}
                    </h4>
                    <p className="text-[11px] text-zinc-300 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Navigation & Progress Dots */}
        <div>
          {/* Progress Indicators */}
          <div className="flex items-center justify-center gap-1.5 mb-5">
            {STEPS.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentStep(i)}
                className={`h-1.5 rounded-full transition-all ${
                  i === currentStep
                    ? "w-6 bg-gradient-to-r from-pink-500 to-rose-500"
                    : "w-2 bg-white/20 hover:bg-white/40"
                }`}
              />
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/10">
            {currentStep > 0 ? (
              <button
                type="button"
                onClick={handlePrev}
                className="py-3 px-4 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white font-semibold text-xs flex items-center gap-1.5 border border-white/10 transition-all"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Zurück</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="py-3 px-4 rounded-xl text-zinc-500 hover:text-zinc-300 text-xs font-semibold transition-colors"
              >
                Überspringen
              </button>
            )}

            <button
              type="button"
              onClick={handleNext}
              className="py-3 px-6 rounded-xl bg-gradient-to-r from-pink-500 via-rose-500 to-purple-600 hover:opacity-95 text-white font-extrabold text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-pink-500/25 active:scale-95 transition-all ml-auto"
            >
              {isLast ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Verstanden &amp; Loslegen!</span>
                </>
              ) : (
                <>
                  <span>Weiter</span>
                  <ChevronRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
