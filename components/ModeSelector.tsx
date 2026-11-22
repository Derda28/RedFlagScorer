"use client";

import React from "react";
import { MessageSquareText, UserCheck, Sparkles } from "lucide-react";

interface ModeSelectorProps {
  currentMode: "chat" | "profile";
  onChangeMode: (mode: "chat" | "profile") => void;
}

export const ModeSelector: React.FC<ModeSelectorProps> = ({
  currentMode,
  onChangeMode,
}) => {
  return (
    <div className="w-full max-w-md mx-auto px-4 pt-4 pb-2">
      <div className="p-1 rounded-2xl bg-[#121218]/90 border border-white/10 backdrop-blur-xl flex items-center shadow-lg relative">
        {/* Chat Analyzer Tab */}
        <button
          onClick={() => onChangeMode("chat")}
          className={`flex-1 relative z-10 py-2.5 px-3 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all duration-300 ${
            currentMode === "chat"
              ? "bg-gradient-to-r from-pink-500 to-rose-600 text-white shadow-lg shadow-pink-500/25 scale-[1.02]"
              : "text-zinc-400 hover:text-white"
          }`}
        >
          <MessageSquareText className="w-4 h-4" />
          <span>Chat Analyzer</span>
          {currentMode === "chat" && (
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
          )}
        </button>

        {/* Profile Analyzer Tab */}
        <button
          onClick={() => onChangeMode("profile")}
          className={`flex-1 relative z-10 py-2.5 px-3 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all duration-300 ${
            currentMode === "profile"
              ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/25 scale-[1.02]"
              : "text-zinc-400 hover:text-white"
          }`}
        >
          <UserCheck className="w-4 h-4" />
          <span>Profile Analyzer</span>
          <span className="px-1.5 py-0.2 rounded-full bg-cyan-400/20 text-cyan-300 text-[9px] font-mono uppercase tracking-wider font-extrabold border border-cyan-400/30">
            NEU
          </span>
        </button>
      </div>
    </div>
  );
};
