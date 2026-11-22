"use client";

import React from "react";
import { Flame, Key, Sparkles, HelpCircle, History } from "lucide-react";

interface NavbarProps {
  onOpenKeyModal: () => void;
  onOpenTutorial: () => void;
  onOpenHistory: () => void;
  hasCustomKey: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenKeyModal,
  onOpenTutorial,
  onOpenHistory,
  hasCustomKey,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-background/80 border-b border-white/10 px-4 py-3">
      <div className="max-w-4xl mx-auto flex items-center justify-between">
        {/* Brand Logo */}
        <div className="flex items-center gap-2.5">
          <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-tr from-rose-600 via-pink-500 to-amber-400 p-[1px] shadow-lg shadow-pink-500/20">
            <div className="w-full h-full bg-[#0E0E12] rounded-xl flex items-center justify-center">
              <Flame className="w-5 h-5 text-pink-400 fill-pink-500/30 animate-pulse" />
            </div>
            {/* Live radar dot */}
            <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-pink-500"></span>
            </span>
          </div>

          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-white via-zinc-200 to-pink-400 bg-clip-text text-transparent">
                RedFlag
              </span>
              <span className="font-mono text-xs px-1.5 py-0.5 rounded bg-pink-500/10 text-pink-400 font-bold border border-pink-500/20 uppercase tracking-wider">
                Radar
              </span>
            </div>
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Verlauf Button */}
          <button
            onClick={onOpenHistory}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-semibold bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white border border-white/10 transition-all shadow-sm"
            title="Frühere Analyse-Ergebnisse ansehen"
          >
            <History className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Verlauf</span>
          </button>

          {/* Tutorial / Hilfe Button (?) */}
          <button
            onClick={onOpenTutorial}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-semibold bg-white/5 hover:bg-white/10 text-pink-400 hover:text-pink-300 border border-white/10 transition-all shadow-sm"
            title="App-Tutorial & Datenschutz ansehen"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Anleitung</span>
          </button>

          {/* Einstellungen Button */}
          <button
            onClick={onOpenKeyModal}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
              hasCustomKey
                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/20"
                : "bg-white/5 text-zinc-300 border border-white/10 hover:bg-white/10 hover:text-white"
            }`}
            title="Sprachstil, Alter & API-Key konfigurieren"
          >
            <Key className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline font-semibold">Einstellungen</span>
          </button>

          <div className="hidden xs:flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider px-2 py-1 rounded-full bg-pink-500/10 text-pink-300 border border-pink-500/20">
            <Sparkles className="w-3 h-3 text-pink-400" />
            <span className="text-[10px]">V2.5</span>
          </div>
        </div>
      </div>
    </header>
  );
};
