"use client";

import React, { useRef, useState } from "react";
import {
  Sparkles,
  Download,
  Share2,
  RotateCcw,
  Copy,
  Check,
  Zap,
  Flame,
  ShieldAlert,
  MessageCircle,
  Eye,
} from "lucide-react";
import { ProfileAnalysisResult } from "@/types";
import { toPng } from "html-to-image";
import confetti from "canvas-confetti";

interface ProfileResultCardProps {
  result: ProfileAnalysisResult;
  onReset: () => void;
  isMock?: boolean;
}

export const ProfileResultCard: React.FC<ProfileResultCardProps> = ({
  result,
  onReset,
  isMock,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedOpener, setCopiedOpener] = useState(false);

  React.useEffect(() => {
    if (result.auraScore < 0) {
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.6 },
        colors: ["#A855F7", "#FF2E93", "#FF4B4B"],
      });
    } else {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#22C55E", "#00F0FF", "#FACC15"],
      });
    }
  }, [result]);

  const handleDownloadImage = async () => {
    if (!cardRef.current) return;
    setIsExporting(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 150));
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        quality: 0.95,
      });

      const link = document.createElement("a");
      link.download = `profile-radar-${result.archetype.toLowerCase().replace(/[^a-z0-9]/g, "-")}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("Profile export error:", err);
      alert("Bild konnte nicht exportiert werden.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleShare = async () => {
    const text = `Mein Profil-Roast auf RedFlag Radar: Archetyp "${result.archetype}" mit ${result.auraScore} Aura! 💀 Schau dir deins an:`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: "RedFlag Radar: Profil Roast 👤",
          text,
          url: window.location.href,
        });
      } catch (e) {
        console.log("Share cancelled", e);
      }
    } else {
      await navigator.clipboard.writeText(`${text} ${window.location.href}`);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const copyOpenerToClipboard = () => {
    navigator.clipboard.writeText(result.bestOpener);
    setCopiedOpener(true);
    setTimeout(() => setCopiedOpener(false), 2000);
  };

  const isNegativeAura = result.auraScore < 0;

  return (
    <div className="w-full max-w-xl mx-auto px-4 py-4 flex flex-col items-center">
      {/* Top Bar */}
      <div className="w-full flex items-center justify-between mb-4 max-w-md">
        <button
          onClick={onReset}
          className="flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-white px-3 py-1.5 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Neues Profil scannen</span>
        </button>

        <span className="text-[11px] font-mono text-purple-400 uppercase tracking-widest flex items-center gap-1">
          <Sparkles className="w-3 h-3" />
          <span>Profile Story Auswertung</span>
        </span>
      </div>

      {/* 9:16 STORY CARD FOR PROFILE ROAST */}
      <div className="w-full flex justify-center">
        <div
          ref={cardRef}
          className="w-full max-w-[400px] min-h-[730px] rounded-[32px] p-6 sm:p-7 relative overflow-hidden flex flex-col justify-between shadow-2xl border border-purple-500/25"
          style={{
            background:
              "radial-gradient(circle at 50% 10%, #220e2e 0%, #0d0a14 55%, #050408 100%)",
          }}
        >
          {/* Subtle noise/grid */}
          <div className="absolute inset-0 bg-[radial-gradient(#ffffff08_1px,transparent_1px)] bg-[size:16px_16px] pointer-events-none" />

          {/* Glowing Aura Top Light */}
          <div
            className={`absolute top-0 left-1/2 -translate-x-1/2 w-64 h-32 blur-3xl pointer-events-none opacity-40 ${
              isNegativeAura ? "bg-purple-600" : "bg-emerald-500"
            }`}
          />

          {/* CARD CONTENT */}
          <div className="relative z-10">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-purple-500/20 border border-purple-500/40 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-purple-300" />
                </div>
                <div>
                  <span className="text-xs font-extrabold tracking-wider text-white uppercase block leading-none">
                    Profile Radar
                  </span>
                  <span className="text-[9px] font-mono text-purple-400 uppercase tracking-widest">
                    {result.platform} Audit
                  </span>
                </div>
              </div>

              <div className="px-2 py-0.5 rounded-full bg-purple-500/10 border border-purple-500/30 text-[10px] font-mono text-purple-300 font-bold uppercase">
                {result.dominantEnergy}
              </div>
            </div>

            {/* AURA SCORE DISPLAY & ARCHETYPE */}
            <div className="relative p-4 rounded-2xl bg-white/[0.04] border border-white/10 backdrop-blur-md mb-3 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400 block mb-1">
                  Profil-Archetyp
                </span>
                <h2 className="text-xl font-black text-white tracking-tight leading-snug mb-1">
                  {result.archetype}
                </h2>
                <span className="text-[11px] text-zinc-400">
                  Cringe-Level: <strong className="text-purple-300">{result.cringeLevel}%</strong> • Risiko: {result.riskLevel}
                </span>
              </div>

              {/* Huge Aura Badge */}
              <div className="relative flex flex-col items-center justify-center shrink-0 w-24 h-20 rounded-2xl bg-black/60 border border-purple-500/30 p-2 shadow-inner">
                <span
                  className={`text-xl sm:text-2xl font-black tracking-tight leading-none ${
                    isNegativeAura ? "text-rose-400" : "text-emerald-400"
                  }`}
                >
                  {result.auraScore > 0 ? `+${result.auraScore}` : result.auraScore}
                </span>
                <span className="text-[9px] font-mono uppercase tracking-wider text-purple-300 mt-1">
                  Aura Score
                </span>
              </div>
            </div>

            {/* BIO ROAST BOX */}
            <div className="p-3.5 rounded-2xl bg-gradient-to-r from-purple-500/15 to-pink-500/10 border border-purple-500/25 mb-3">
              <div className="flex items-center gap-1.5 text-purple-300 text-[11px] font-bold uppercase tracking-wider mb-1">
                <Eye className="w-3.5 h-3.5 text-purple-400" />
                <span>Bio &amp; Vibe Roast</span>
              </div>
              <p className="text-xs text-zinc-200 leading-relaxed font-medium">
                &ldquo;{result.bioRoast}&rdquo;
              </p>
            </div>

            {/* STATS: RATIO & AESTHETIC */}
            <div className="grid grid-cols-1 gap-2 mb-3">
              <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-between text-xs gap-2">
                <span className="text-zinc-400 font-mono text-[10px] uppercase shrink-0">
                  Follower-Ratio:
                </span>
                <span className="text-zinc-200 font-medium text-right break-words">
                  {result.ratioVerdict}
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-between text-xs gap-2">
                <span className="text-zinc-400 font-mono text-[10px] uppercase shrink-0">
                  Foto-Stil:
                </span>
                <span className="text-zinc-200 font-medium text-right break-words">
                  {result.photoAesthetic}
                </span>
              </div>
            </div>

            {/* 3 RED FLAGS & 1 GREEN FLAG */}
            <div className="space-y-1.5 mb-3">
              {result.redFlags.slice(0, 3).map((flag, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2 p-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-200 text-[11px] leading-tight"
                >
                  <span className="text-xs leading-none shrink-0">🚩</span>
                  <span className="font-medium">{flag}</span>
                </div>
              ))}

              <div className="flex items-start gap-2 p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-200 text-[11px] leading-tight">
                <span className="text-xs leading-none shrink-0">🍀</span>
                <span className="font-medium">{result.greenFlag}</span>
              </div>
            </div>

            {/* BEST OPENER / FIRST MOVE */}
            <div className="p-3 rounded-2xl bg-cyan-950/30 border border-cyan-500/30 relative">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-1.5 text-cyan-400 text-[10px] font-bold uppercase tracking-wider">
                  <MessageCircle className="w-3 h-3" />
                  <span>Bester First Move / Opener</span>
                </div>
                <button
                  onClick={copyOpenerToClipboard}
                  className="text-[10px] text-cyan-400 hover:text-white flex items-center gap-1 font-mono"
                >
                  {copiedOpener ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedOpener ? "Kopiert" : "Kopieren"}</span>
                </button>
              </div>
              <p className="text-xs text-cyan-100 font-medium italic">
                &ldquo;{result.bestOpener}&rdquo;
              </p>
            </div>
          </div>

          {/* FOOTER WATERMARK */}
          <div className="relative z-10 pt-3 border-t border-white/10 flex items-center justify-between text-[10px] font-mono text-zinc-500">
            <span className="font-bold text-zinc-400">RedFlagRadar.app</span>
            <span className="text-purple-400 font-semibold">
              Profile Edition 👤
            </span>
          </div>
        </div>
      </div>

      {/* ACTION BUTTONS */}
      <div className="w-full max-w-[400px] mt-5 flex flex-col gap-2.5">
        <button
          onClick={handleDownloadImage}
          disabled={isExporting}
          className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500 hover:opacity-95 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-xl shadow-purple-500/25 active:scale-[0.98] transition-transform"
        >
          <Download className="w-4 h-4" />
          <span>
            {isExporting ? "Erzeuge Story..." : "Als Story-Bild speichern (9:16 PNG)"}
          </span>
        </button>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={handleShare}
            className="py-3 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-xs flex items-center justify-center gap-1.5 border border-white/10 active:scale-95 transition-all"
          >
            <Share2 className="w-4 h-4 text-purple-400" />
            <span>{copiedLink ? "Link kopiert!" : "Ergebnis teilen"}</span>
          </button>

          <button
            onClick={onReset}
            className="py-3 px-3 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white font-semibold text-xs flex items-center justify-center gap-1.5 border border-white/5 active:scale-95 transition-all"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Anderes Profil</span>
          </button>
        </div>
      </div>
    </div>
  );
};
