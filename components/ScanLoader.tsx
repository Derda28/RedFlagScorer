"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Eye, UserCheck, Flame } from "lucide-react";

interface ScanLoaderProps {
  imagePreviewUrl?: string | null;
  mode?: "chat" | "profile";
}

const CHAT_STATUS_PHRASES = [
  "Analysiere Ghosting-Gefahr...",
  "Entschlüssele Antworten nach 4 Stunden...",
  "Berechne akutes Delusion-Level...",
  "Dekodiere 'haha ja'-Signale...",
  "Suche nach Spuren von echtem Interesse...",
  "Prüfe, wer wem hinterherrennt...",
  "Messung von einseitigem Texting-Investment...",
  "Generiere ungeschöntes Urteil...",
];

const PROFILE_STATUS_PHRASES = [
  "Scanne Bio nach toxischen Emojis...",
  "Berechne akuten Cringe-Faktor...",
  "Analysiere Follower-zu-Following Ratio...",
  "Enttarne Spiegelselfies mit Blitz...",
  "Ermittle Aura-Punkte (-5000 bis +10000)...",
  "Suche nach Crypto-Bro & Main-Character-Vibes...",
  "Generiere maßgeschneiderten First Move Opener...",
];

export const ScanLoader: React.FC<ScanLoaderProps> = ({
  imagePreviewUrl,
  mode = "chat",
}) => {
  const [phraseIndex, setPhraseIndex] = useState(0);
  const phrases = mode === "profile" ? PROFILE_STATUS_PHRASES : CHAT_STATUS_PHRASES;

  useEffect(() => {
    const interval = setInterval(() => {
      setPhraseIndex((prev) => (prev + 1) % phrases.length);
    }, 1300);
    return () => clearInterval(interval);
  }, [phrases.length]);

  const isProfile = mode === "profile";

  return (
    <div className="w-full max-w-md mx-auto px-4 py-8 flex flex-col items-center text-center">
      {/* Scanner Screen */}
      <div
        className={`relative w-64 h-80 sm:w-72 sm:h-96 rounded-3xl overflow-hidden border-2 shadow-2xl bg-[#0E0E14] mb-8 flex items-center justify-center ${
          isProfile
            ? "border-purple-500/50 shadow-purple-500/20"
            : "border-pink-500/50 shadow-pink-500/20"
        }`}
      >
        {imagePreviewUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imagePreviewUrl}
            alt="Scan Object"
            className="w-full h-full object-cover opacity-80 filter contrast-125"
          />
        ) : (
          <div className="flex flex-col items-center justify-center p-6 text-zinc-500 space-y-3">
            <div className="relative">
              <div
                className={`w-16 h-16 rounded-full border-2 animate-spin ${
                  isProfile
                    ? "border-purple-500/30 border-t-purple-400"
                    : "border-pink-500/30 border-t-pink-500"
                }`}
              />
              {isProfile ? (
                <UserCheck className="w-7 h-7 text-purple-400 absolute inset-0 m-auto" />
              ) : (
                <Eye className="w-7 h-7 text-pink-400 absolute inset-0 m-auto" />
              )}
            </div>
            <span
              className={`text-xs font-mono uppercase tracking-widest ${
                isProfile ? "text-purple-400" : "text-pink-400"
              }`}
            >
              {isProfile ? "Scanne Profil-Vibe..." : "Scanne Chat-Verlauf..."}
            </span>
          </div>
        )}

        {/* Laser Beam Animation */}
        <motion.div
          animate={{
            top: ["0%", "92%", "0%"],
          }}
          transition={{
            repeat: Infinity,
            duration: 2.1,
            ease: "easeInOut",
          }}
          className={`absolute left-0 right-0 h-1.5 z-20 pointer-events-none ${
            isProfile
              ? "bg-gradient-to-r from-transparent via-purple-400 to-transparent shadow-[0_0_20px_#a855f7,0_0_10px_#00f0ff]"
              : "bg-gradient-to-r from-transparent via-pink-400 to-transparent shadow-[0_0_20px_#ff2e93,0_0_10px_#00f0ff]"
          }`}
        >
          <div
            className={`h-10 -mt-10 pointer-events-none ${
              isProfile
                ? "bg-gradient-to-t from-purple-500/20 to-transparent"
                : "bg-gradient-to-t from-pink-500/20 to-transparent"
            }`}
          />
        </motion.div>

        {/* HUD Markers */}
        <div
          className={`absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 pointer-events-none ${
            isProfile ? "border-purple-400" : "border-pink-400"
          }`}
        />
        <div
          className={`absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 pointer-events-none ${
            isProfile ? "border-purple-400" : "border-pink-400"
          }`}
        />
        <div
          className={`absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 pointer-events-none ${
            isProfile ? "border-purple-400" : "border-pink-400"
          }`}
        />
        <div
          className={`absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 pointer-events-none ${
            isProfile ? "border-purple-400" : "border-pink-400"
          }`}
        />

        {/* Status Tag */}
        <div
          className={`absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-black/85 backdrop-blur-md border flex items-center gap-1.5 text-[10px] font-mono ${
            isProfile
              ? "border-purple-500/40 text-purple-300"
              : "border-pink-500/40 text-pink-300"
          }`}
        >
          <span
            className={`w-2 h-2 rounded-full animate-ping ${
              isProfile ? "bg-purple-400" : "bg-pink-400"
            }`}
          />
          <span>{isProfile ? "PROFILE OCR ACTIVE" : "CHAT RADAR ACTIVE"}</span>
        </div>
      </div>

      {/* Rotating Phrases */}
      <div className="h-12 flex items-center justify-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={phraseIndex}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35 }}
            className="flex items-center gap-2 text-sm sm:text-base font-bold text-white tracking-wide"
          >
            <Sparkles
              className={`w-4 h-4 animate-spin ${
                isProfile ? "text-purple-400" : "text-pink-400"
              }`}
            />
            <span>{phrases[phraseIndex]}</span>
          </motion.div>
        </AnimatePresence>
      </div>

      <p className="text-xs text-zinc-500 mt-2 font-mono">
        {isProfile
          ? "KI berechnet Aura, Cringe-Faktor & Match-Chancen..."
          : "KI analysiert Kontext, Emojis & Antwortzeiten..."}
      </p>
    </div>
  );
};
