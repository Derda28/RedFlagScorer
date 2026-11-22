"use client";

import React, { useState } from "react";
import {
  User,
  Heart,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Users2,
  Calendar,
  Compass,
  SlidersHorizontal,
  Target,
  ArrowLeftRight,
  RotateCcw,
} from "lucide-react";
import {
  PersonGender,
  RelationshipType,
  UserPersona,
  ZodiacSign,
  ToneStyle,
  getToneByAge,
  getToneLabel,
} from "@/types";
import { calculateModelAccuracy } from "@/lib/accuracy";

interface PersonaSelectorProps {
  persona: UserPersona;
  onChange: (updated: UserPersona) => void;
  onReset?: () => void;
}

const RELATIONSHIP_OPTIONS: {
  id: RelationshipType;
  label: string;
  icon: string;
  badge: string;
}[] = [
  { id: "dating", label: "Dating / Kennenlernen", icon: "🍸", badge: "Kennenlernphase & Absichten" },
  { id: "relationship", label: "Feste Beziehung", icon: "💍", badge: "Partner(in) / Respekt & Alltag" },
  { id: "crush", label: "Schwarm / Crush", icon: "💘", badge: "Verliebt & Echtes Interesse" },
  { id: "ex", label: "Ex-Partner(in)", icon: "💔", badge: "Vergangenheit & Aufwärmen" },
  { id: "friendship", label: "Beste Freunde / Kumpel", icon: "🤝", badge: "Loyalität & Einseitigkeit" },
  { id: "family", label: "Familie (Eltern / Geschwister)", icon: "🏡", badge: "Fürsorge vs. Vorwürfe" },
  { id: "work", label: "Arbeit / Kollege / Chef", icon: "💼", badge: "Grenzen & Sachlichkeit" },
  { id: "other", label: "Sonstiges", icon: "💬", badge: "Allgemeines Gespräch" },
];

const ZODIAC_SIGNS: { name: ZodiacSign; symbol: string }[] = [
  { name: "Unbekannt", symbol: "❓" },
  { name: "Widder", symbol: "♈" },
  { name: "Stier", symbol: "♉" },
  { name: "Zwillinge", symbol: "♊" },
  { name: "Krebs", symbol: "♋" },
  { name: "Löwe", symbol: "♌" },
  { name: "Jungfrau", symbol: "♍" },
  { name: "Waage", symbol: "♎" },
  { name: "Skorpion", symbol: "♏" },
  { name: "Schütze", symbol: "♐" },
  { name: "Steinbock", symbol: "♑" },
  { name: "Wassermann", symbol: "♒" },
  { name: "Fische", symbol: "♓" },
];

const TONE_OPTIONS: { id: ToneStyle; label: string; desc: string; icon: string }[] = [
  { id: "genz", label: "Jugendsprache & Social Media (bis 24)", desc: "Locker, modern, viral", icon: "🔥" },
  { id: "normal", label: "Alltagssprache (25–45)", desc: "Direkt, modern, humorvoll, ohne Jugendslang", icon: "💬" },
  { id: "mature", label: "Erwachsen & Reif (46–55)", desc: "Psychologisch fundiert, niveauvoll, tiefgründig", icon: "🍷" },
  { id: "diplomatic", label: "Diplomatisch & Sanft (ab 56)", desc: "Konstruktiv, empathisch, deeskalierend", icon: "🕊️" },
];

export const PersonaSelector: React.FC<PersonaSelectorProps> = ({
  persona,
  onChange,
  onReset,
}) => {
  const [showAccuracyBreakdown, setShowAccuracyBreakdown] = useState(false);
  const [showAdvancedDetails, setShowAdvancedDetails] = useState(
    Boolean(
      persona.partnerName ||
        persona.partnerGender ||
        persona.partnerZodiac ||
        persona.userZodiac ||
        persona.userAge ||
        persona.toneStyle
    )
  );

  const accuracy = calculateModelAccuracy(persona);

  const handleUserGenderChange = (gender: PersonGender) => {
    onChange({ ...persona, userGender: gender });
  };

  const handlePartnerGenderChange = (gender: PersonGender) => {
    onChange({ ...persona, partnerGender: gender });
  };

  const handleRelationshipChange = (rel: RelationshipType) => {
    onChange({ ...persona, relationshipType: rel });
  };

  const handleAgeChange = (val: string) => {
    const num = parseInt(val, 10);
    onChange({ ...persona, userAge: isNaN(num) ? undefined : num });
  };

  const handleToneChange = (tone: ToneStyle) => {
    onChange({ ...persona, toneStyle: tone });
  };

  const currentRel = persona.relationshipType;
  const currentTone = persona.toneStyle || getToneByAge(persona.userAge);

  return (
    <div className="w-full bg-[#121218]/90 border border-white/10 backdrop-blur-xl rounded-2xl p-4 sm:p-5 mb-5 text-left transition-all">
      {/* Header */}
      <div className="flex items-center justify-between mb-3.5">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-pink-500/20 border border-pink-500/40 flex items-center justify-center text-pink-400">
            <User className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs sm:text-sm font-black text-white uppercase tracking-wider leading-none">
              Wer bist du &amp; wie steht ihr zueinander?
            </h3>
            <p className="text-[10px] sm:text-[11px] text-zinc-400 mt-0.5">
              Hilft der KI, Rollen, geheime Absichten &amp; Beziehungsdynamiken treffsicher zu roasten
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onReset && (
            <button
              type="button"
              onClick={onReset}
              className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-rose-500/20 text-zinc-400 hover:text-rose-300 border border-white/10 hover:border-rose-500/30 text-[10px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Alle Angaben leeren"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Angaben zurücksetzen</span>
            </button>
          )}

          <span className="text-[10px] font-mono text-zinc-400 bg-white/5 border border-white/10 px-2 py-0.5 rounded-full uppercase tracking-wider">
            Kontext
          </span>
        </div>
      </div>

      {/* DYNAMISCHE MODELL-RICHTIGKEIT (GENAUIGKEITS-ANZEIGE) */}
      <div className="mb-4 p-3 sm:p-3.5 rounded-xl bg-gradient-to-r from-black/80 via-purple-950/20 to-black/80 border border-white/10 relative overflow-hidden transition-all shadow-inner">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0">
              <Target className="w-3.5 h-3.5" />
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs font-bold text-white uppercase tracking-wider">
                Modell-Richtigkeit
              </span>
              <span
                className={`text-[9px] font-mono px-2 py-0.5 rounded-full border font-bold uppercase tracking-wider ${accuracy.badgeBg}`}
              >
                {accuracy.level}
              </span>
            </div>
          </div>

          <div className="flex items-baseline gap-1 shrink-0">
            <span
              className={`text-xl sm:text-2xl font-black font-mono tracking-tight transition-all duration-300 ${accuracy.levelColor}`}
            >
              {accuracy.score}%
            </span>
            <span className="text-[10px] text-zinc-400 font-mono">Richtigkeit</span>
          </div>
        </div>

        {/* Dynamischer Fortschrittsbalken */}
        <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden mb-2 relative">
          <div
            className="h-full bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-400 transition-all duration-500 ease-out rounded-full"
            style={{ width: `${accuracy.score}%` }}
          />
        </div>

        {/* Infotext & Aufklapp-Button */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[10px]">
          <span className="text-zinc-300 font-medium">
            {accuracy.summaryText}
          </span>
          <button
            type="button"
            onClick={() => setShowAccuracyBreakdown(!showAccuracyBreakdown)}
            className="text-pink-400 hover:text-pink-300 font-semibold underline underline-offset-2 shrink-0 self-start sm:self-auto cursor-pointer transition-colors"
          >
            {showAccuracyBreakdown
              ? "Faktoren einklappen"
              : `${accuracy.answeredCount}/${accuracy.totalFactors} Faktoren einsehen`}
          </button>
        </div>

        {/* Aufklappbare 8 Faktoren */}
        {showAccuracyBreakdown && (
          <div className="mt-3 pt-3 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-2 animate-fade-in">
            {accuracy.factors.map((factor) => (
              <div
                key={factor.id}
                className={`p-2 rounded-lg border text-[10px] transition-all flex flex-col justify-between ${
                  factor.completed
                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-200"
                    : "bg-white/[0.02] border-white/5 text-zinc-500"
                }`}
              >
                <div className="flex items-center justify-between font-bold mb-1 gap-1">
                  <span className="leading-tight">{factor.label}</span>
                  <span
                    className={`font-mono text-[9px] px-1.5 py-0.5 rounded shrink-0 ${
                      factor.completed
                        ? "bg-emerald-500/20 text-emerald-300 font-bold"
                        : "bg-white/5 text-zinc-400"
                    }`}
                  >
                    {factor.completed ? "✓ Aktiv" : `+${factor.weight}%`}
                  </span>
                </div>
                <span className="text-[10px] text-zinc-400 leading-snug block">
                  {factor.valueDescription || factor.hint}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 1. Main User Configuration (Name & Gender & Age) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
        {/* User Name */}
        <div>
          <label className="block text-[11px] font-bold text-zinc-300 mb-1.5 uppercase tracking-wider">
            Dein Name / Spitzname
          </label>
          <input
            type="text"
            value={persona.userName}
            onChange={(e) => onChange({ ...persona, userName: e.target.value })}
            placeholder="z. B. Sarah, Alex, Luca..."
            className="w-full py-2.5 px-3 rounded-xl bg-black/40 border border-white/10 hover:border-white/20 focus:border-pink-500 text-white text-xs placeholder:text-zinc-600 outline-none transition-colors"
          />
        </div>

        {/* User Gender Selection */}
        <div>
          <label className="block text-[11px] font-bold text-zinc-300 mb-1.5 uppercase tracking-wider">
            Dein Geschlecht
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => handleUserGenderChange("weiblich")}
              className={`py-2 px-1 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1 ${
                persona.userGender === "weiblich"
                  ? "bg-rose-500/20 border-rose-500 text-rose-300 shadow-md shadow-rose-500/20"
                  : "bg-white/5 border-white/10 text-zinc-400 hover:text-white hover:border-white/20"
              }`}
            >
              <span>👩</span>
              <span>Frau</span>
            </button>

            <button
              type="button"
              onClick={() => handleUserGenderChange("männlich")}
              className={`py-2 px-1 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1 ${
                persona.userGender === "männlich"
                  ? "bg-blue-500/20 border-blue-500 text-blue-300 shadow-md shadow-blue-500/20"
                  : "bg-white/5 border-white/10 text-zinc-400 hover:text-white hover:border-white/20"
              }`}
            >
              <span>👨</span>
              <span>Mann</span>
            </button>

            <button
              type="button"
              onClick={() => handleUserGenderChange("divers")}
              className={`py-2 px-1 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1 ${
                persona.userGender === "divers"
                  ? "bg-purple-500/20 border-purple-500 text-purple-300 shadow-md shadow-purple-500/20"
                  : "bg-white/5 border-white/10 text-zinc-400 hover:text-white hover:border-white/20"
              }`}
            >
              <span>✨</span>
              <span>Divers</span>
            </button>
          </div>
        </div>

        {/* Dein Alter (Passt automatisch Sprache an!) */}
        <div>
          <label className="block text-[11px] font-bold text-zinc-300 mb-1.5 uppercase tracking-wider flex items-center justify-between">
            <span>Dein Alter</span>
            <span className="text-[9px] text-zinc-500 font-normal">Passt KI-Sprache an</span>
          </label>
          <div className="relative">
            <input
              type="number"
              min={12}
              max={99}
              value={persona.userAge ?? ""}
              onChange={(e) => handleAgeChange(e.target.value)}
              placeholder="z. B. 24, 32, 50..."
              className="w-full py-2.5 px-3 rounded-xl bg-black/40 border border-white/10 hover:border-white/20 focus:border-amber-400 text-white text-xs placeholder:text-zinc-600 outline-none transition-colors"
            />
            {persona.userAge && (
              <span className="absolute right-3 top-2.5 text-[10px] font-mono text-amber-400">
                {getToneLabel(getToneByAge(persona.userAge))}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* 2. Relationship Type Selector */}
      <div className="mb-4 pt-3 border-t border-white/5">
        <label className="block text-[11px] font-bold text-zinc-300 mb-2 uppercase tracking-wider flex items-center gap-1.5">
          <Users2 className="w-3.5 h-3.5 text-amber-400" />
          <span>In welcher Verbindung steht ihr? (Beziehungsstatus)</span>
        </label>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {RELATIONSHIP_OPTIONS.map((item) => {
            const isSelected = currentRel === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleRelationshipChange(item.id)}
                className={`p-2.5 rounded-xl border text-left transition-all relative flex flex-col justify-between ${
                  isSelected
                    ? "bg-gradient-to-br from-pink-500/20 to-purple-600/20 border-pink-500 text-white shadow-lg shadow-pink-500/10"
                    : "bg-black/30 border-white/10 text-zinc-400 hover:text-white hover:border-white/20"
                }`}
              >
                <div className="flex items-center gap-1.5 mb-1">
                  <span className="text-base shrink-0">{item.icon}</span>
                  <span
                    className={`text-xs font-bold leading-tight ${
                      isSelected ? "text-pink-300" : "text-zinc-200"
                    }`}
                  >
                    {item.label}
                  </span>
                </div>
                <span className="text-[9px] font-mono text-zinc-500 leading-tight block">
                  {item.badge}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Deep-Dive Details: Partner, Sternzeichen & Sprache (Ausklappbar) */}
      <div className="pt-2 border-t border-white/5">
        <button
          type="button"
          onClick={() => setShowAdvancedDetails(!showAdvancedDetails)}
          className="w-full flex items-center justify-between text-[11px] font-semibold text-zinc-400 hover:text-white py-1 transition-colors"
        >
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
            <span>
              Zusatz-Checks: Sternzeichen, Partner-Info &amp; KI-Sprachstil anpassen
            </span>
          </span>
          {showAdvancedDetails ? (
            <ChevronUp className="w-3.5 h-3.5 text-zinc-400" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
          )}
        </button>

        {showAdvancedDetails && (
          <div className="space-y-4 mt-3 pt-3 border-t border-white/5 animate-fade-in">
            {/* Sternzeichen (Astro-Check) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-purple-950/20 border border-purple-500/20">
              <div>
                <label className="block text-[10px] font-bold text-purple-300 mb-1 uppercase tracking-wider flex items-center gap-1">
                  <Compass className="w-3 h-3 text-purple-400" />
                  <span>Dein Sternzeichen</span>
                </label>
                <select
                  value={persona.userZodiac || "Unbekannt"}
                  onChange={(e) =>
                    onChange({
                      ...persona,
                      userZodiac: e.target.value as ZodiacSign,
                    })
                  }
                  className="w-full py-2 px-3 rounded-lg bg-black/50 border border-purple-500/30 text-white text-xs outline-none focus:border-purple-400"
                >
                  {ZODIAC_SIGNS.map((z) => (
                    <option key={z.name} value={z.name} className="bg-zinc-900 text-white">
                      {z.symbol} {z.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-purple-300 mb-1 uppercase tracking-wider flex items-center gap-1">
                  <Compass className="w-3 h-3 text-purple-400" />
                  <span>Partner Sternzeichen (optional)</span>
                </label>
                <select
                  value={persona.partnerZodiac || "Unbekannt"}
                  onChange={(e) =>
                    onChange({
                      ...persona,
                      partnerZodiac: e.target.value as ZodiacSign,
                    })
                  }
                  className="w-full py-2 px-3 rounded-lg bg-black/50 border border-purple-500/30 text-white text-xs outline-none focus:border-purple-400"
                >
                  {ZODIAC_SIGNS.map((z) => (
                    <option key={z.name} value={z.name} className="bg-zinc-900 text-white">
                      {z.symbol} {z.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Partner Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-zinc-400 mb-1 uppercase tracking-wider">
                  Name des Chatpartners
                </label>
                <input
                  type="text"
                  value={persona.partnerName || ""}
                  onChange={(e) =>
                    onChange({ ...persona, partnerName: e.target.value })
                  }
                  placeholder="z. B. Dennis, Mia, Mama, Chef..."
                  className="w-full py-2 px-3 rounded-xl bg-black/40 border border-white/10 hover:border-white/20 focus:border-purple-500 text-white text-xs placeholder:text-zinc-600 outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-zinc-400 mb-1 uppercase tracking-wider">
                  Geschlecht des Chatpartners
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() => handlePartnerGenderChange("männlich")}
                    className={`py-2 px-1 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1 ${
                      persona.partnerGender === "männlich"
                        ? "bg-blue-500/20 border-blue-500 text-blue-300"
                        : "bg-white/5 border-white/10 text-zinc-400 hover:text-white"
                    }`}
                  >
                    <span>👨</span>
                    <span>Mann</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handlePartnerGenderChange("weiblich")}
                    className={`py-2 px-1 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1 ${
                      persona.partnerGender === "weiblich"
                        ? "bg-rose-500/20 border-rose-500 text-rose-300"
                        : "bg-white/5 border-white/10 text-zinc-400 hover:text-white"
                    }`}
                  >
                    <span>👩</span>
                    <span>Frau</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handlePartnerGenderChange("divers")}
                    className={`py-2 px-1 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1 ${
                      persona.partnerGender === "divers"
                        ? "bg-purple-500/20 border-purple-500 text-purple-300"
                        : "bg-white/5 border-white/10 text-zinc-400 hover:text-white"
                    }`}
                  >
                    <span>✨</span>
                    <span>Divers</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Wer hat was geschrieben? (Sprechblasen-Rollen) */}
            <div className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-500/20 flex flex-col sm:flex-row items-center justify-between gap-2.5">
              <div className="text-left text-xs">
                <span className="text-white font-bold block flex items-center gap-1.5">
                  <ArrowLeftRight className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Wer hat was geschrieben? (Nachrichten-Zuordnung)</span>
                </span>
                <span className="text-[11px] text-zinc-300 block mt-0.5">
                  {persona.swapSides || persona.userBubbleSide === "left"
                    ? `Umgekehrt: Du (${persona.userName || "Ich"}) hast die grauen/weißen Nachrichten geschrieben`
                    : `Normal: Du (${persona.userName || "Ich"}) hast die grünen/rechten Nachrichten geschrieben`}
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  const isSwapped = persona.swapSides || persona.userBubbleSide === "left";
                  onChange({
                    ...persona,
                    swapSides: !isSwapped,
                    userBubbleSide: !isSwapped ? "left" : "right",
                  });
                }}
                className="py-2 px-3 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 font-bold text-xs border border-emerald-500/40 flex items-center gap-1.5 active:scale-95 transition-all shrink-0 cursor-pointer"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                <span>Rollen umkehren</span>
              </button>
            </div>

            {/* Manuelle Sprachstil-Wahl (Tone of Voice) */}
            <div className="p-3 rounded-xl bg-black/40 border border-white/10">
              <label className="block text-[10px] font-bold text-zinc-300 mb-2 uppercase tracking-wider flex items-center gap-1.5">
                <SlidersHorizontal className="w-3 h-3 text-cyan-400" />
                <span>KI-Sprachstil wählen (manuell oder automatisch nach Alter)</span>
              </label>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {TONE_OPTIONS.map((t) => {
                  const isSelected = currentTone === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => handleToneChange(t.id)}
                      className={`p-2 rounded-lg border text-left transition-all ${
                        isSelected
                          ? "bg-cyan-500/20 border-cyan-400 text-white shadow-md shadow-cyan-500/10"
                          : "bg-black/30 border-white/10 text-zinc-400 hover:text-white"
                      }`}
                    >
                      <div className="flex items-center gap-1 mb-0.5">
                        <span className="text-sm shrink-0">{t.icon}</span>
                        <span className="text-[11px] font-bold leading-tight">{t.label}</span>
                      </div>
                      <span className="text-[9px] text-zinc-400 leading-tight block">
                        {t.desc}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
