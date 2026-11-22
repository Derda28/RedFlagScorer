"use client";

import React, { useState, useEffect } from "react";
import { X, Key, Check, AlertCircle, Sparkles } from "lucide-react";

interface ApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveKey: (key: string) => void;
  currentKey: string;
}

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({
  isOpen,
  onClose,
  onSaveKey,
  currentKey,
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
    }, 800);
  };

  const handleClear = () => {
    setKeyInput("");
    onSaveKey("");
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-md bg-[#121218] border border-white/10 rounded-2xl p-6 shadow-2xl shadow-pink-500/10">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 rounded-xl bg-pink-500/10 border border-pink-500/20 text-pink-400">
            <Key className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Google Gemini API Key</h3>
            <p className="text-xs text-zinc-400">Für unbegrenzte Live-Vision-Analysen</p>
          </div>
        </div>

        <p className="text-xs text-zinc-300 mb-4 leading-relaxed">
          Standardmäßig läuft RedFlag Radar im <strong>Demo- & Fallback-Modus</strong>.
          Wenn du deine eigenen Screenshots live von <strong>Gemini 1.5 Flash Vision</strong> analysieren lassen möchtest, kannst du hier deinen kostenlosen Google AI Studio API-Key hinterlegen.
        </p>

        <div className="space-y-3 mb-5">
          <input
            type="password"
            placeholder="AIzaSy..."
            value={keyInput}
            onChange={(e) => setKeyInput(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-black/60 border border-white/15 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-pink-500 transition-colors font-mono"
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
                onClick={handleClear}
                className="text-zinc-500 hover:text-red-400 transition-colors"
              >
                Key entfernen
              </button>
            )}
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleSave}
            className="flex-1 py-3 rounded-xl bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-pink-500/25 transition-all"
          >
            {saved ? (
              <>
                <Check className="w-4 h-4 text-emerald-300" />
                <span>Gespeichert!</span>
              </>
            ) : (
              <span>Speichern & Schließen</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
