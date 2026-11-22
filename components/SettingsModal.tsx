"use client";

import React, { useState, useEffect } from "react";
import { X, Key, Check, AlertCircle, Sparkles, SlidersHorizontal, User, Shield } from "lucide-react";
import { ToneStyle, UserPersona, getToneByAge, getToneLabel } from "@/types";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveKey: (key: string) => void;
  currentKey: string;
  persona: UserPersona;
  onPersonaChange: (updated: UserPersona) => void;
}

const TONE_OPTIONS: { id: ToneStyle; label: string; desc: string; icon: string }[] = [
  { id: "genz", label: "Jugendsprache & Social Media (bis 24)", desc: "Locker, modern, Slang & Social-Media-Begriffe", icon: "🔥" },
  { id: "normal", label: "Alltagssprache (25–45)", desc: "Direkt, modern, humorvoll, ohne Jugendslang", icon: "💬" },
  { id: "mature", label: "Erwachsen & Reif (46–55)", desc: "Psychologisch fundiert, niveauvoll, tiefgründig", icon: "🍷" },
  { id: "diplomatic", label: "Diplomatisch & Sanft (ab 56)", desc: "Konstruktiv, empathisch, deeskalierend", icon: "🕊️" },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  onSaveKey,
  currentKey,
  persona,
  onPersonaChange,
}) => {
  const [keyInput, setKeyInput] = useState(currentKey);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setKeyInput(currentKey);
  }, [currentKey]);

  if (!isOpen) return null;

  const handleSave = () => {
    onSaveKey(keyInput.trim());
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 600);
  };

  const handleClearKey = () => {
    setKeyInput("");
    onSaveKey("");
  };

  const handleAgeChange = (val: string) => {
    const num = parseInt(val, 10);
    onPersonaChange({ ...persona, userAge: isNaN(num) ? undefined : num });
  };

  const handleToneChange = (tone: ToneStyle) => {
    onPersonaChange({ ...persona, toneStyle: tone });
  };

  const currentTone = persona.toneStyle || getToneByAge(persona.userAge);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-lg bg-[#121218] border border-white/10 rounded-3xl p-6 shadow-2xl shadow-pink-500/10 max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Title */}
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-pink-500/20 to-purple-600/20 border border-pink-500/30 text-pink-400">
            <SlidersHorizontal className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-black text-white">App- &amp; KI-Einstellungen</h3>
            <p className="text-xs text-zinc-400">Sprachstil, Alter &amp; API-Konfiguration</p>
          </div>
        </div>

        {/* SEKTION 1: SPRACHSTIL & ALTER */}
        <div className="mb-6 p-4 rounded-2xl bg-white/[0.03] border border-white/10">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <span>🗣️ KI-Sprachstil &amp; Tonalität</span>
            </span>
            <span className="text-[10px] font-mono text-pink-400 bg-pink-500/10 px-2 py-0.5 rounded-full border border-pink-500/20">
              Live anpassbar
            </span>
          </div>

          <p className="text-xs text-zinc-300 mb-3 leading-relaxed">
            Wähle, wie die KI mit dir spricht. Wenn du dein Alter eingibst, passt sich die Sprache automatisch an (z. B. keine Jugendsprache für Erwachsene).
          </p>

          {/* Alter Eingabe */}
          <div className="mb-4">
            <label className="block text-[11px] font-bold text-zinc-300 mb-1.5 uppercase tracking-wider">
              Dein Alter (Jahre)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={12}
                max={99}
                value={persona.userAge ?? ""}
                onChange={(e) => handleAgeChange(e.target.value)}
                placeholder="z. B. 24, 38..."
                className="w-28 py-2.5 px-3 rounded-xl bg-black/60 border border-white/15 text-sm text-white focus:outline-none focus:border-pink-500 font-mono"
              />
              <span className="text-xs text-zinc-400">
                {persona.userAge
                  ? `👉 Empfehlung: ${getToneLabel(getToneByAge(persona.userAge))}`
                  : "Freiwillig, steuert die Wortwahl"}
              </span>
            </div>
          </div>

          {/* Manuelle Auswahl der Tonalität */}
          <div>
            <label className="block text-[11px] font-bold text-zinc-300 mb-2 uppercase tracking-wider">
              Manuelle Sprachstil-Wahl
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {TONE_OPTIONS.map((t) => {
                const isSelected = currentTone === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleToneChange(t.id)}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      isSelected
                        ? "bg-pink-500/20 border-pink-500 text-white shadow-md shadow-pink-500/10"
                        : "bg-black/40 border-white/10 text-zinc-400 hover:text-white hover:border-white/20"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="text-base">{t.icon}</span>
                      <span className="text-xs font-bold text-white">{t.label}</span>
                    </div>
                    <p className="text-[10px] text-zinc-400 leading-snug">{t.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* SEKTION 2: GEMINI API KEY */}
        <div className="mb-6 p-4 rounded-2xl bg-white/[0.03] border border-white/10">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <Key className="w-3.5 h-3.5 text-amber-400" />
              <span>Google Gemini API Key</span>
            </span>
            {currentKey && (
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                Aktiv
              </span>
            )}
          </div>

          <p className="text-xs text-zinc-400 mb-3 leading-relaxed">
            Optional: Falls du ein eigenes Kontingent verwenden möchtest, kannst du hier deinen Google AI Studio API-Key hinterlegen.
          </p>

          <input
            type="password"
            placeholder="AIzaSy..."
            value={keyInput}
            onChange={(e) => setKeyInput(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl bg-black/60 border border-white/15 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-pink-500 transition-colors font-mono mb-2"
          />

          <div className="flex items-center justify-between text-[11px] text-zinc-400">
            <a
              href="https://aistudio.google.com/app/apikey"
              target="_blank"
              rel="noreferrer"
              className="text-pink-400 hover:underline flex items-center gap-1"
            >
              <Sparkles className="w-3 h-3" />
              Kostenlosen Key bei Google AI Studio holen
            </a>
            {currentKey && (
              <button
                type="button"
                onClick={handleClearKey}
                className="text-zinc-500 hover:text-red-400 transition-colors"
              >
                Key löschen
              </button>
            )}
          </div>
        </div>

        {/* Footer Button */}
        <div className="flex gap-2">
          <button
            onClick={handleSave}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-pink-500/25 active:scale-95 transition-all"
          >
            {saved ? (
              <>
                <Check className="w-4 h-4 text-emerald-300" />
                <span>Einstellungen gespeichert!</span>
              </>
            ) : (
              <span>Speichern &amp; Schließen</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
