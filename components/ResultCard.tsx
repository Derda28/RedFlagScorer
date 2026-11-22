"use client";

import React, { useRef, useState } from "react";
import {
  Flame,
  Download,
  Share2,
  RotateCcw,
  Clock,
  Zap,
  Brain,
  Lightbulb,
  UserCheck,
  Crosshair,
  Sparkles,
  HeartCrack,
  Users2,
  Compass,
  AlertTriangle,
  Eye,
  Target,
  MessageSquareQuote,
  Activity,
  ShieldAlert,
  Hourglass,
  TrendingUp,
} from "lucide-react";
import { AnalysisResult, UserPersona } from "@/types";
import { toPng } from "html-to-image";
import confetti from "canvas-confetti";
import { ReplyGeneratorModal } from "@/components/ReplyGeneratorModal";
import { ensureClownMeter, ensurePsychometer } from "@/lib/clownAndPsychometer";
import { ensureGaslightingDetector } from "@/lib/gaslightingDetector";
import { ensureFutureForecast } from "@/lib/futureForecast";

interface ResultCardProps {
  result: AnalysisResult;
  onReset: () => void;
  isMock?: boolean;
  persona?: UserPersona;
  customApiKey?: string;
}

type ResultTab = "scores" | "forecast" | "manipulation" | "secrets" | "astro" | "character";

export const ResultCard: React.FC<ResultCardProps> = ({
  result,
  onReset,
  isMock,
  persona,
  customApiKey,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [activeSection, setActiveSection] = useState<ResultTab>("scores");
  const [isExporting, setIsExporting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isReplyModalOpen, setIsReplyModalOpen] = useState(false);

  const clown = ensureClownMeter(result);
  const psycho = ensurePsychometer(result);
  const manipulation = ensureGaslightingDetector(result);
  const forecast = ensureFutureForecast(result);

  React.useEffect(() => {
    if (result.redFlagScore >= 70) {
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.6 },
        colors: ["#FF2E93", "#FF4B4B", "#7F1D1D"],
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
        pixelRatio: 3,
        quality: 0.95,
      });

      const link = document.createElement("a");
      const tabSuffix =
        activeSection === "forecast"
          ? "forecast"
          : activeSection === "manipulation"
          ? "manipulation"
          : activeSection === "secrets"
          ? "secrets"
          : activeSection === "astro"
          ? "astro"
          : activeSection === "character"
          ? "psyche"
          : "story";
      link.download = `redflag-radar-${tabSuffix}-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("Export failed", err);
      alert("Fehler beim Erstellen des Bildes.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator
        .share({
          title: "Mein RedFlag Radar Ergebnis",
          text: `Mein Red Flag Index liegt bei ${result.redFlagScore}%! Teste deinen Chat auf RedFlag Radar.`,
          url: window.location.href,
        })
        .catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const getStatusBadgeColor = (label: string) => {
    const l = (label || "").toLowerCase();
    if (l.includes("toxisch") || l.includes("hölle") || l.includes("alarm") || l.includes("sahara")) {
      return "bg-rose-500/20 text-rose-300 border-rose-500/40 shadow-rose-500/20";
    }
    if (l.includes("delusion") || l.includes("vorsicht") || l.includes("schleudertrauma") || l.includes("suspect")) {
      return "bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-amber-500/20";
    }
    return "bg-emerald-500/20 text-emerald-300 border-emerald-500/40 shadow-emerald-500/20";
  };

  const getCardBg = () => {
    switch (activeSection) {
      case "forecast":
        return "radial-gradient(circle at 50% 10%, #1c1438 0%, #0c081e 60%, #05030f 100%)";
      case "manipulation":
        return "radial-gradient(circle at 50% 10%, #2b0e14 0%, #12060b 60%, #060205 100%)";
      case "secrets":
        return "radial-gradient(circle at 50% 10%, #291218 0%, #0e070b 60%, #060305 100%)";
      case "astro":
        return "radial-gradient(circle at 50% 10%, #15112e 0%, #090717 60%, #04030a 100%)";
      case "character":
        return "radial-gradient(circle at 50% 10%, #1e1028 0%, #0c0912 60%, #050408 100%)";
      default:
        return "radial-gradient(circle at 50% 10%, #201026 0%, #0c0a12 60%, #06050a 100%)";
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto px-4 py-4 flex flex-col items-center">
      {/* Top Controls: Reset & Sektion-Switcher */}
      <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-2.5 mb-4 max-w-md">
        <button
          onClick={onReset}
          className="flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-white px-3 py-1.5 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-colors shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Neuer Scan</span>
        </button>

        {/* 6 Category Tabs */}
        <div className="p-1 rounded-xl bg-black/60 border border-white/10 grid grid-cols-3 sm:grid-cols-6 gap-1 w-full sm:w-auto">
          <button
            onClick={() => setActiveSection("scores")}
            className={`py-1 px-1.5 rounded-lg text-[10px] sm:text-[11px] font-bold flex items-center justify-center gap-1 transition-all ${
              activeSection === "scores"
                ? "bg-pink-500 text-white shadow-md shadow-pink-500/25"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <span>🚩 Scores</span>
          </button>

          <button
            onClick={() => setActiveSection("forecast")}
            className={`py-1 px-1.5 rounded-lg text-[10px] sm:text-[11px] font-bold flex items-center justify-center gap-1 transition-all ${
              activeSection === "forecast"
                ? "bg-violet-600 text-white shadow-md shadow-violet-600/25"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Hourglass className="w-3 h-3" />
            <span>🔮 Zukunft</span>
          </button>

          <button
            onClick={() => setActiveSection("manipulation")}
            className={`py-1 px-1.5 rounded-lg text-[10px] sm:text-[11px] font-bold flex items-center justify-center gap-1 transition-all ${
              activeSection === "manipulation"
                ? "bg-red-600 text-white shadow-md shadow-red-600/25"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <ShieldAlert className="w-3 h-3" />
            <span>🎭 Radar</span>
          </button>

          <button
            onClick={() => setActiveSection("secrets")}
            className={`py-1 px-1.5 rounded-lg text-[10px] sm:text-[11px] font-bold flex items-center justify-center gap-1 transition-all ${
              activeSection === "secrets"
                ? "bg-rose-600 text-white shadow-md shadow-rose-600/25"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Eye className="w-3 h-3" />
            <span>🕵️ Secrets</span>
          </button>

          <button
            onClick={() => setActiveSection("astro")}
            className={`py-1 px-1.5 rounded-lg text-[10px] sm:text-[11px] font-bold flex items-center justify-center gap-1 transition-all ${
              activeSection === "astro"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/25"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Compass className="w-3 h-3" />
            <span>✨ Astro</span>
          </button>

          <button
            onClick={() => setActiveSection("character")}
            className={`py-1 px-1.5 rounded-lg text-[10px] sm:text-[11px] font-bold flex items-center justify-center gap-1 transition-all ${
              activeSection === "character"
                ? "bg-purple-600 text-white shadow-md shadow-purple-600/25"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Brain className="w-3 h-3" />
            <span>🧠 Psyche</span>
          </button>
        </div>
      </div>

      {/* 9:16 STORY CARD WRAPPER */}
      <div className="w-full flex justify-center">
        <div
          ref={cardRef}
          className="w-full max-w-[400px] min-h-[740px] rounded-[32px] p-6 sm:p-7 relative overflow-hidden flex flex-col justify-between shadow-2xl border border-white/15"
          style={{ background: getCardBg() }}
        >
          {/* Subtle grid */}
          <div className="absolute inset-0 bg-[radial-gradient(#ffffff0a_1px,transparent_1px)] bg-[size:16px_16px] pointer-events-none" />

          {/* Top Glow Aura */}
          <div
            className={`absolute -top-20 -left-20 w-52 h-52 rounded-full blur-3xl pointer-events-none transition-colors duration-500 ${
              activeSection === "forecast"
                ? "bg-violet-600/30"
                : activeSection === "manipulation"
                ? "bg-red-600/30"
                : activeSection === "secrets"
                ? "bg-rose-600/25"
                : activeSection === "astro"
                ? "bg-indigo-600/25"
                : activeSection === "character"
                ? "bg-purple-600/25"
                : "bg-pink-500/20"
            }`}
          />

          {/* ======================================================== */}
          {/* SEKTION 1: SCORES & VERDICT                               */}
          {/* ======================================================== */}
          {activeSection === "scores" && (
            <div className="relative z-10 flex flex-col justify-between h-full">
              <div>
                {/* Header Branding */}
                <div className="flex items-center justify-between border-b border-white/10 pb-2.5 mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-pink-500/20 border border-pink-500/40 flex items-center justify-center">
                      <Flame className="w-4 h-4 text-pink-400 fill-pink-500" />
                    </div>
                    <div>
                      <span className="text-xs font-black tracking-wider text-white uppercase block leading-none">
                        RedFlag Radar
                      </span>
                      <span className="text-[9px] font-mono text-zinc-400 uppercase tracking-widest">
                        {result.vibeTag || "Chat Reality Check"}
                      </span>
                    </div>
                  </div>

                  {/* Dynamic Status Badge determined by AI */}
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border text-center ${getStatusBadgeColor(
                      result.statusLabel
                    )}`}
                    title={result.statusLabel}
                  >
                    {result.statusLabel}
                  </span>
                </div>

                {/* Score Dual-Gauges with Dynamic AI Sub-Roasts */}
                <div className="grid grid-cols-2 gap-2.5 mb-3">
                  {/* Red Flag Score */}
                  <div className="p-3 rounded-2xl bg-black/50 border border-rose-500/30 backdrop-blur-md flex flex-col items-center text-center">
                    <span className="text-[10px] font-mono uppercase text-zinc-400 mb-0.5">
                      Red Flag Score
                    </span>
                    <span className="text-3xl font-black text-rose-400 leading-none">
                      {result.redFlagScore}%
                    </span>
                    <span className="text-[10px] text-zinc-300 mt-1 leading-tight px-1">
                      {result.redFlagComment || "Alarmstufe Rot 🚨"}
                    </span>
                  </div>

                  {/* Clown- / Delusion-o-Meter Gauge */}
                  <div className="p-3 rounded-2xl bg-black/50 border border-amber-500/30 backdrop-blur-md flex flex-col items-center text-center">
                    <span className="text-[10px] font-mono uppercase text-zinc-400 mb-0.5 flex items-center gap-1">
                      <span>🤡 Clown-o-Meter</span>
                    </span>
                    <span className="text-3xl font-black text-amber-300 leading-none">
                      {clown.score}%
                    </span>
                    <span className="text-[10px] text-zinc-300 mt-1 leading-tight px-1 font-semibold">
                      {clown.label}
                    </span>
                  </div>
                </div>

                {/* CLOWN-O-METER SPEKTRUM (0 = Gesunder Verstand, 100 = Richtiger Clown) */}
                <div className="p-2.5 rounded-xl bg-gradient-to-r from-emerald-950/20 via-amber-950/20 to-rose-950/20 border border-amber-500/25 mb-3 text-[10px]">
                  <div className="flex items-center justify-between text-[9px] font-mono mb-1">
                    <span className="text-emerald-400 font-bold">0% Gesunder Verstand 🧠</span>
                    <span className="text-rose-400 font-bold">100% Richtiger Clown 🤡</span>
                  </div>

                  <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden relative">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 via-amber-400 to-rose-500 rounded-full transition-all duration-700"
                      style={{ width: `${clown.score}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between mt-1 text-[9px] gap-2">
                    <span className="text-zinc-300">
                      Stufe: <strong className="text-amber-300">{clown.stage}</strong>
                    </span>
                    <span className="font-mono font-bold text-amber-300 shrink-0">
                      {clown.score}/100
                    </span>
                  </div>

                  {clown.clownMoment && (
                    <div className="mt-1.5 pt-1.5 border-t border-white/5 text-[9px] text-zinc-300 italic flex items-start gap-1">
                      <span className="text-amber-400 font-bold not-italic shrink-0">🎪 Clown-Moment:</span>
                      <span className="leading-snug">&ldquo;{clown.clownMoment}&rdquo;</span>
                    </div>
                  )}
                </div>

                {/* Dynamische Modell-Richtigkeit & Konfidenz-Anzeige */}
                <div className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-gradient-to-r from-black/70 via-purple-950/20 to-black/70 border border-white/10 mb-3 text-[10px]">
                  <div className="flex items-center gap-1.5">
                    <Target className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    <div>
                      <span className="font-bold text-white uppercase tracking-wider block leading-none">
                        Modell-Richtigkeit: {result.modelAccuracy ?? 92}%
                      </span>
                      <span className="text-[9px] text-zinc-400">
                        Basierend auf deinen Antworten kalibriert
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="w-14 h-1.5 rounded-full bg-white/10 overflow-hidden hidden sm:block">
                      <div
                        className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 rounded-full transition-all duration-700"
                        style={{ width: `${result.modelAccuracy ?? 92}%` }}
                      />
                    </div>
                    <span className="font-mono font-black text-cyan-300 text-xs">
                      {result.modelAccuracy ?? 92}%
                    </span>
                  </div>
                </div>

                {/* Dynamic Brutal Verdict */}
                <div className="p-3.5 rounded-2xl bg-gradient-to-r from-pink-500/15 via-rose-500/10 to-transparent border border-pink-500/25 mb-3">
                  <div className="flex items-center gap-1.5 text-pink-400 text-[10px] font-bold uppercase tracking-wider mb-1">
                    <Zap className="w-3.5 h-3.5 fill-pink-400" />
                    <span>{result.verdictTitle || "Brutal Honest Verdict"}</span>
                  </div>
                  <p className="text-xs text-zinc-200 leading-snug font-medium">
                    &ldquo;{result.verdict}&rdquo;
                  </p>
                </div>

                {/* Key Metrics: Dynamic Balance Comment & Response Times */}
                <div className="grid grid-cols-1 gap-2 mb-3">
                  {/* Effort Balance Bar */}
                  <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10">
                    <div className="flex items-center justify-between text-[10px] mb-1 font-mono">
                      <span className="text-pink-300 font-bold">
                        Du ({result.metrics.effortUserPercent}%)
                      </span>
                      <span className="text-zinc-400">
                        Partner ({result.metrics.effortPartnerPercent}%)
                      </span>
                    </div>

                    <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden flex">
                      <div
                        className="bg-gradient-to-r from-pink-500 to-rose-500 h-full transition-all duration-700"
                        style={{ width: `${result.metrics.effortUserPercent}%` }}
                      />
                      <div
                        className="bg-cyan-500 h-full transition-all duration-700"
                        style={{ width: `${result.metrics.effortPartnerPercent}%` }}
                      />
                    </div>

                    {result.metrics.balanceComment && (
                      <span className="text-[10px] text-zinc-400 mt-1.5 block italic leading-tight">
                        💬 {result.metrics.balanceComment}
                      </span>
                    )}
                  </div>

                  {/* Avg Response Times */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-2 rounded-xl bg-black/40 border border-white/5 flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-pink-400 shrink-0" />
                      <div>
                        <span className="text-[9px] font-mono text-zinc-400 block leading-tight">
                          Deine Zeit
                        </span>
                        <span className="text-[11px] font-bold text-white block">
                          {result.metrics.avgResponseTimeUser}
                        </span>
                      </div>
                    </div>
                    <div className="p-2 rounded-xl bg-black/40 border border-white/5 flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      <div>
                        <span className="text-[9px] font-mono text-zinc-400 block leading-tight">
                          Partner Zeit
                        </span>
                        <span className="text-[11px] font-bold text-white block">
                          {result.metrics.avgResponseTimePartner}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Flags Quotes List */}
                <div className="space-y-1.5 mb-3">
                  {result.redFlags.slice(0, 2).map((flag, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-200 text-[11px] leading-snug flex items-start gap-1.5"
                    >
                      <span className="text-rose-400 shrink-0 mt-0.5">🚩</span>
                      <span className="break-words">{flag}</span>
                    </div>
                  ))}

                  {result.greenFlags[0] && (
                    <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-200 text-[11px] leading-snug flex items-start gap-1.5">
                      <span className="text-emerald-400 shrink-0 mt-0.5">✅</span>
                      <span className="font-medium break-words">{result.greenFlags[0]}</span>
                    </div>
                  )}
                </div>

                {/* Dynamic AI Advice Box */}
                {result.advice && (
                  <div className="p-2 rounded-xl bg-cyan-950/30 border border-cyan-500/30 flex items-start gap-2 text-cyan-200 text-[11px] leading-tight mb-2">
                    <Lightbulb className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-cyan-300">KI-Tipp:</strong> {result.advice}
                    </span>
                  </div>
                )}

                {/* Quick Reply Button inside Score Card */}
                <button
                  type="button"
                  onClick={() => setIsReplyModalOpen(true)}
                  className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-pink-500/20 via-rose-500/20 to-purple-600/20 hover:from-pink-500/30 hover:to-purple-600/30 border border-pink-500/40 text-pink-200 font-bold text-xs flex items-center justify-center gap-1.5 transition-all mb-2 cursor-pointer shadow-md shadow-pink-500/10"
                >
                  <MessageSquareQuote className="w-3.5 h-3.5 text-pink-400" />
                  <span>💬 Was soll ich antworten? (Hier klicken)</span>
                </button>
              </div>

              {/* Watermark Footer */}
              <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[10px] font-mono text-zinc-500">
                <span className="font-bold text-zinc-400">RedFlagRadar.app</span>
                <span className="text-pink-400 font-semibold">Chat Reality Check 🔥</span>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* SEKTION: ZUKUNFTSPROGNOSE (FUTURE FORECAST & TIMELINE)   */}
          {/* ======================================================== */}
          {activeSection === "forecast" && (
            <div className="relative z-10 flex flex-col justify-between h-full">
              <div>
                {/* Header */}
                <div className="flex items-center justify-between border-b border-white/10 pb-2.5 mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-violet-500/20 border border-violet-500/40 flex items-center justify-center">
                      <Hourglass className="w-4 h-4 text-violet-300" />
                    </div>
                    <div>
                      <span className="text-xs font-black tracking-wider text-white uppercase block leading-none">
                        Zukunfts-Orakel
                      </span>
                      <span className="text-[9px] font-mono text-violet-400 uppercase tracking-widest">
                        KI-Prognose & Zeitstrahl
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-full border font-bold ${
                        forecast.relationshipSurvivalRate >= 60
                          ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300"
                          : forecast.relationshipSurvivalRate >= 30
                          ? "bg-amber-500/15 border-amber-500/30 text-amber-300"
                          : "bg-rose-500/15 border-rose-500/30 text-rose-300"
                      }`}
                    >
                      {forecast.relationshipSurvivalRate}% Überlebenschance
                    </span>
                  </div>
                </div>

                {/* Hero Prognose Headline */}
                <div className="p-3.5 rounded-2xl bg-black/60 border border-violet-500/30 backdrop-blur-md mb-3">
                  <div className="flex items-center justify-between mb-2 pb-2 border-b border-white/5">
                    <div>
                      <span className="text-[9px] font-mono text-zinc-400 uppercase tracking-widest block">
                        Überlebens-Wahrscheinlichkeit
                      </span>
                      <div className="flex items-baseline gap-1.5 mt-0.5">
                        <span
                          className={`text-2xl font-black ${
                            forecast.relationshipSurvivalRate >= 60
                              ? "text-emerald-400"
                              : forecast.relationshipSurvivalRate >= 30
                              ? "text-amber-400"
                              : "text-rose-400"
                          }`}
                        >
                          {forecast.relationshipSurvivalRate}%
                        </span>
                        <span className="text-[10px] text-zinc-400 font-mono">
                          (nächste 3–6 Monate)
                        </span>
                      </div>
                    </div>

                    <div className="text-right max-w-[200px]">
                      <span className="text-xs font-black text-violet-200 leading-tight block">
                        {forecast.outcomeHeadline}
                      </span>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden relative">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${
                        forecast.relationshipSurvivalRate >= 60
                          ? "bg-gradient-to-r from-cyan-400 to-emerald-400 shadow-lg shadow-emerald-500/50"
                          : forecast.relationshipSurvivalRate >= 30
                          ? "bg-gradient-to-r from-amber-400 to-yellow-500"
                          : "bg-gradient-to-r from-rose-500 to-red-600 shadow-lg shadow-rose-500/50"
                      }`}
                      style={{ width: `${Math.max(5, forecast.relationshipSurvivalRate)}%` }}
                    />
                  </div>
                </div>

                {/* Chronologischer Zeitstrahl (Timeline) */}
                <div className="mb-3">
                  <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider block mb-1.5 font-bold flex items-center justify-between">
                    <span>⏳ Chronologischer Zeitstrahl:</span>
                    <span className="text-violet-400 font-semibold text-[9px]">Wahrscheinlichkeit</span>
                  </span>
                  <div className="space-y-1.5">
                    {forecast.timeline.map((step, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-xl bg-black/50 border border-white/10 text-left relative overflow-hidden"
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-black text-violet-300">
                            {step.timeframe}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`text-[9px] px-1.5 py-0.2 rounded font-mono font-bold ${
                                step.dangerLevel === "Kritisch"
                                  ? "bg-rose-500/20 text-rose-300 border border-rose-500/40"
                                  : step.dangerLevel === "Riskant"
                                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                                  : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                              }`}
                            >
                              {step.dangerLevel}
                            </span>
                            <span className="text-[10px] font-mono text-zinc-400 font-bold">
                              {step.likelihood}%
                            </span>
                          </div>
                        </div>
                        <p className="text-[11px] text-zinc-200 leading-tight">
                          {step.prediction}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Best Case vs. Worst Case Matrix */}
                <div className="p-2.5 rounded-xl bg-violet-950/20 border border-violet-500/30 mb-2">
                  <div className="grid grid-cols-2 gap-2 text-[10px] leading-snug">
                    <div className="bg-black/40 p-2 rounded-lg border border-emerald-500/20">
                      <span className="text-emerald-300 font-bold block uppercase mb-0.5">
                        🌟 Best Case:
                      </span>
                      <span className="text-zinc-300">{forecast.bestCaseScenario}</span>
                    </div>
                    <div className="bg-black/40 p-2 rounded-lg border border-rose-500/20">
                      <span className="text-rose-300 font-bold block uppercase mb-0.5">
                        💀 Worst Case:
                      </span>
                      <span className="text-zinc-300">{forecast.worstCaseScenario}</span>
                    </div>
                  </div>
                </div>

                {/* Auslöser & Exit-Strategie */}
                <div className="p-2 rounded-xl bg-black/40 border border-white/10 flex flex-col gap-1 text-[11px] leading-tight mb-2">
                  <div className="text-zinc-300">
                    <strong className="text-amber-400 font-mono text-[10px] uppercase">
                      ⚠️ Fass zum Überlaufen:
                    </strong>{" "}
                    {forecast.breakingPointTrigger}
                  </div>
                  <div className="text-zinc-300 pt-1 border-t border-white/5">
                    <strong className="text-cyan-400 font-mono text-[10px] uppercase">
                      🛡️ Rettung / Exit-Strategie:
                    </strong>{" "}
                    {forecast.exitStrategy}
                  </div>
                </div>
              </div>

              {/* Watermark Footer */}
              <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[10px] font-mono text-zinc-500">
                <span className="font-bold text-zinc-400">RedFlagRadar.app</span>
                <span className="text-violet-400 font-semibold">Future Forecast & Timeline 🔮</span>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* SEKTION: GASLIGHTING & MANIPULATION DETECTOR             */}
          {/* ======================================================== */}
          {activeSection === "manipulation" && (
            <div className="relative z-10 flex flex-col justify-between h-full">
              <div>
                {/* Header */}
                <div className="flex items-center justify-between border-b border-white/10 pb-2.5 mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-red-500/20 border border-red-500/40 flex items-center justify-center">
                      <ShieldAlert className="w-4 h-4 text-red-400" />
                    </div>
                    <div>
                      <span className="text-xs font-black tracking-wider text-white uppercase block leading-none">
                        Gaslighting Radar
                      </span>
                      <span className="text-[9px] font-mono text-red-400 uppercase tracking-widest">
                        Manipulation & DARVO Check
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-full border font-bold ${
                        manipulation.manipulationScore >= 60
                          ? "bg-red-500/15 border-red-500/30 text-red-300"
                          : manipulation.manipulationScore >= 35
                          ? "bg-amber-500/15 border-amber-500/30 text-amber-300"
                          : "bg-emerald-500/15 border-emerald-500/30 text-emerald-300"
                      }`}
                    >
                      {manipulation.manipulationScore}% Index
                    </span>
                  </div>
                </div>

                {/* Score & Status Hero Banner */}
                <div className="p-3.5 rounded-2xl bg-black/60 border border-red-500/30 backdrop-blur-md mb-3">
                  <div className="flex items-center justify-between mb-2 pb-2 border-b border-white/5">
                    <div>
                      <span className="text-[9px] font-mono text-zinc-400 uppercase tracking-widest block">
                        Manipulations-Index
                      </span>
                      <span
                        className={`text-2xl font-black ${
                          manipulation.manipulationScore >= 60
                            ? "text-red-400"
                            : manipulation.manipulationScore >= 35
                            ? "text-amber-400"
                            : "text-emerald-400"
                        }`}
                      >
                        {manipulation.manipulationScore}%
                      </span>
                    </div>

                    <div className="text-right max-w-[210px]">
                      <span className="text-[10px] font-black text-white leading-tight block">
                        {manipulation.statusLabel}
                      </span>
                      <span className="text-[9px] font-mono text-zinc-400 mt-0.5 block leading-tight">
                        {manipulation.realityDistortionLevel}
                      </span>
                    </div>
                  </div>

                  {/* Progress Meter Bar */}
                  <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden relative">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${
                        manipulation.manipulationScore >= 60
                          ? "bg-gradient-to-r from-amber-500 to-red-600 shadow-lg shadow-red-500/50"
                          : manipulation.manipulationScore >= 35
                          ? "bg-gradient-to-r from-emerald-400 to-amber-500"
                          : "bg-gradient-to-r from-cyan-400 to-emerald-400"
                      }`}
                      style={{ width: `${Math.max(5, manipulation.manipulationScore)}%` }}
                    />
                  </div>
                </div>

                {/* Entdeckte Manipulationstaktiken */}
                <div className="mb-3">
                  <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider block mb-1.5 font-bold">
                    🎭 Entdeckte Taktiken & Zitate:
                  </span>
                  <div className="space-y-1.5">
                    {manipulation.detectedTactics.slice(0, 2).map((tactic, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-xl bg-black/50 border border-white/10 text-left"
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-black text-red-300">
                            {tactic.tacticName}
                          </span>
                          <span
                            className={`text-[9px] px-1.5 py-0.2 rounded font-mono font-bold ${
                              tactic.severity === "Alarmierend"
                                ? "bg-red-500/20 text-red-300 border border-red-500/40"
                                : tactic.severity === "Mittel"
                                ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                                : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                            }`}
                          >
                            {tactic.severity}
                          </span>
                        </div>
                        {tactic.quote && (
                          <div className="text-[11px] text-zinc-200 italic mb-1 bg-white/5 px-2 py-1 rounded border-l-2 border-red-400">
                            &ldquo;{tactic.quote}&rdquo;
                          </div>
                        )}
                        <p className="text-[10px] text-zinc-400 leading-tight">
                          {tactic.explanation}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Gaslighting Proof: Was dir eingeredet wird vs. Realität */}
                {manipulation.gaslightingProof && (
                  <div className="p-2.5 rounded-xl bg-rose-950/20 border border-red-500/30 mb-2.5">
                    <span className="text-[10px] font-mono uppercase text-red-400 block mb-1 font-bold">
                      🔍 Realitäts-Check (Wahrheit vs. Schein)
                    </span>
                    <div className="grid grid-cols-1 gap-1.5 text-[11px] leading-snug">
                      <div className="bg-black/40 p-2 rounded-lg border border-red-500/20">
                        <span className="text-red-300 font-bold block text-[10px] uppercase">
                          Was dir eingeredet wird:
                        </span>
                        <span className="text-zinc-300">{manipulation.gaslightingProof.whatTheyClaim}</span>
                      </div>
                      <div className="bg-black/40 p-2 rounded-lg border border-emerald-500/20">
                        <span className="text-emerald-300 font-bold block text-[10px] uppercase">
                          Die objektive Wahrheit:
                        </span>
                        <span className="text-zinc-200">{manipulation.gaslightingProof.theObjectiveTruth}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Psychologischer Selbstschutz-Tipp */}
                {manipulation.defenseAdvice && (
                  <div className="p-2 rounded-xl bg-cyan-950/30 border border-cyan-500/30 flex items-start gap-2 text-cyan-200 text-[11px] leading-tight mb-2">
                    <Lightbulb className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-cyan-300">Schutzschild-Tipp:</strong> {manipulation.defenseAdvice}
                    </span>
                  </div>
                )}
              </div>

              {/* Watermark Footer */}
              <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[10px] font-mono text-zinc-500">
                <span className="font-bold text-zinc-400">RedFlagRadar.app</span>
                <span className="text-red-400 font-semibold">Gaslighting & DARVO Shield 🛡️</span>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* SEKTION 2: GEHEIMES (ANDERE BEZIEHUNG & ROSTER-CHECK)    */}
          {/* ======================================================== */}
          {activeSection === "secrets" && (
            <div className="relative z-10 flex flex-col justify-between h-full">
              <div>
                {/* Header */}
                <div className="flex items-center justify-between border-b border-white/10 pb-2.5 mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-rose-500/20 border border-rose-500/40 flex items-center justify-center">
                      <Eye className="w-4 h-4 text-rose-400" />
                    </div>
                    <div>
                      <span className="text-xs font-black tracking-wider text-white uppercase block leading-none">
                        Secret Radar
                      </span>
                      <span className="text-[9px] font-mono text-rose-400 uppercase tracking-widest">
                        Heimlichkeiten &amp; Roster
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-rose-300 uppercase px-2 py-0.5 rounded-full bg-rose-500/10 border border-rose-500/20">
                    SNEAKY CHECK
                  </span>
                </div>

                {/* 2 Key Probabilities */}
                <div className="grid grid-cols-2 gap-2.5 mb-3">
                  {/* Andere Beziehung */}
                  <div className="p-3 rounded-2xl bg-black/50 border border-rose-500/40 backdrop-blur-md flex flex-col items-center text-center">
                    <span className="text-[9px] font-mono uppercase text-zinc-400 mb-0.5">
                      Vergeben / Andere Beziehung?
                    </span>
                    <span className="text-3xl font-black text-rose-400 leading-none">
                      {result.secretDynamics?.otherRelationshipProbability ?? 35}%
                    </span>
                    <span className="text-[10px] text-zinc-300 mt-1 font-semibold">
                      {(result.secretDynamics?.otherRelationshipProbability ?? 0) >= 60
                        ? "Verdacht extrem hoch! ⚠️"
                        : "Eher unwahrscheinlich"}
                    </span>
                  </div>

                  {/* Mehrere am Laufen (Roster) */}
                  <div className="p-3 rounded-2xl bg-black/50 border border-amber-500/40 backdrop-blur-md flex flex-col items-center text-center">
                    <span className="text-[9px] font-mono uppercase text-zinc-400 mb-0.5">
                      Roster / Mehrere am Start?
                    </span>
                    <span className="text-3xl font-black text-amber-300 leading-none">
                      {result.secretDynamics?.rosterProbability ?? 45}%
                    </span>
                    <span className="text-[10px] text-zinc-300 mt-1 font-semibold">
                      {(result.secretDynamics?.rosterProbability ?? 0) >= 60
                        ? "Aktives Roster erkannt 👥"
                        : "Exklusiver Fokus"}
                    </span>
                  </div>
                </div>

                {/* Secret Verdict */}
                <div className="p-3 rounded-2xl bg-rose-950/30 border border-rose-500/30 mb-3">
                  <span className="text-[10px] font-mono uppercase text-rose-400 block mb-0.5 font-bold">
                    🕵️ Verdachts-Befund
                  </span>
                  <p className="text-xs text-rose-100 leading-snug font-medium">
                    {result.secretDynamics?.verdict ||
                      "Verdächtige Verhaltensmuster deuten auf parallele Kontakte hin."}
                  </p>
                </div>

                {/* Indizien für andere Beziehung */}
                <div className="p-2.5 rounded-xl bg-black/40 border border-white/10 mb-2">
                  <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider block mb-1">
                    Indizien für Heimlichtuerei:
                  </span>
                  <ul className="space-y-1">
                    {(
                      result.secretDynamics?.otherRelationshipClues || [
                        "Antwortpausen zu Feierabend- & Wochenendzeiten",
                      ]
                    ).map((clue, idx) => (
                      <li key={idx} className="text-[11px] text-zinc-300 flex items-start gap-1.5">
                        <span className="text-rose-400 shrink-0">•</span>
                        <span>{clue}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Indizien für Roster */}
                <div className="p-2.5 rounded-xl bg-black/40 border border-white/10 mb-2">
                  <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider block mb-1">
                    Indizien für Roster-Management (Parallele Chats):
                  </span>
                  <ul className="space-y-1">
                    {(
                      result.secretDynamics?.rosterClues || [
                        "Copy-Paste-Vibes ohne persönliche Rückfragen",
                      ]
                    ).map((clue, idx) => (
                      <li key={idx} className="text-[11px] text-zinc-300 flex items-start gap-1.5">
                        <span className="text-amber-400 shrink-0">•</span>
                        <span>{clue}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Watermark Footer */}
              <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[10px] font-mono text-zinc-500">
                <span className="font-bold text-zinc-400">RedFlagRadar.app</span>
                <span className="text-rose-400 font-semibold">Sneaky Radar 🕵️</span>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* SEKTION 3: ASTRO & STERNZEICHEN-CHECK                    */}
          {/* ======================================================== */}
          {activeSection === "astro" && (
            <div className="relative z-10 flex flex-col justify-between h-full">
              <div>
                {/* Header */}
                <div className="flex items-center justify-between border-b border-white/10 pb-2.5 mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center">
                      <Compass className="w-4 h-4 text-indigo-400" />
                    </div>
                    <div>
                      <span className="text-xs font-black tracking-wider text-white uppercase block leading-none">
                        Cosmic Radar
                      </span>
                      <span className="text-[9px] font-mono text-indigo-400 uppercase tracking-widest">
                        Sternzeichen &amp; Elemente
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-indigo-300 uppercase px-2 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/20">
                    ASTRO AUDIT
                  </span>
                </div>

                {/* Astro Signs & Compatibility Gauge */}
                <div className="p-3.5 rounded-2xl bg-black/50 border border-indigo-500/30 backdrop-blur-md mb-3">
                  <div className="flex items-center justify-around text-center mb-3">
                    <div>
                      <span className="text-[9px] font-mono uppercase text-zinc-400 block mb-0.5">
                        Du
                      </span>
                      <span className="text-sm sm:text-base font-black text-pink-300 block">
                        {result.astroAnalysis?.userSign || "Skorpion ♏"}
                      </span>
                    </div>

                    <div className="px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-center">
                      <span className="text-[10px] font-mono text-indigo-300 block">
                        Harmonie
                      </span>
                      <span className="text-lg font-black text-indigo-200 leading-none">
                        {result.astroAnalysis?.compatibilityScore ?? 45}%
                      </span>
                    </div>

                    <div>
                      <span className="text-[9px] font-mono uppercase text-zinc-400 block mb-0.5">
                        Partner
                      </span>
                      <span className="text-sm sm:text-base font-black text-cyan-300 block">
                        {result.astroAnalysis?.partnerSign || "Zwillinge ♊"}
                      </span>
                    </div>
                  </div>

                  {/* Element Clash */}
                  <div className="p-2 rounded-xl bg-indigo-950/40 border border-indigo-500/20 text-center">
                    <span className="text-[10px] font-mono text-indigo-300 block uppercase tracking-wider mb-0.5">
                      Elementar-Check:
                    </span>
                    <span className="text-xs font-bold text-white">
                      {result.astroAnalysis?.elementClash || "Wasser trifft Luft"}
                    </span>
                  </div>
                </div>

                {/* Cosmic Verdict */}
                <div className="p-3.5 rounded-2xl bg-gradient-to-r from-indigo-500/15 via-purple-500/10 to-transparent border border-indigo-500/25 mb-3">
                  <div className="flex items-center gap-1.5 text-indigo-300 text-[10px] font-bold uppercase tracking-wider mb-1">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Kosmisches Urteil</span>
                  </div>
                  <p className="text-xs text-zinc-200 leading-snug font-medium">
                    &ldquo;{result.astroAnalysis?.cosmicVerdict ||
                      "Das Universum rät hier dringend zu gesunden emotionalen Grenzen."}&rdquo;
                  </p>
                </div>

                <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/10 text-center">
                  <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block mb-1">
                    Planeten-Fazit
                  </span>
                  <p className="text-[11px] text-zinc-300 italic">
                    {(result.astroAnalysis?.compatibilityScore ?? 50) < 50
                      ? "Karmischer Crash-Kurs. Hier prallen völlig inkompatible Energien aufeinander."
                      : "Gute Sternenkonstellation, solange die Kommunikation ehrlich bleibt."}
                  </p>
                </div>
              </div>

              {/* Watermark Footer */}
              <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[10px] font-mono text-zinc-500">
                <span className="font-bold text-zinc-400">RedFlagRadar.app</span>
                <span className="text-indigo-400 font-semibold">Cosmic Match ✨</span>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* SEKTION 4: CHARAKTER- & PSYCHE-CHECK                      */}
          {/* ======================================================== */}
          {activeSection === "character" && (
            <div className="relative z-10 flex flex-col justify-between h-full">
              <div>
                {/* Header */}
                <div className="flex items-center justify-between border-b border-white/10 pb-2.5 mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-purple-500/20 border border-purple-500/40 flex items-center justify-center">
                      <Brain className="w-4 h-4 text-purple-300" />
                    </div>
                    <div>
                      <span className="text-xs font-black tracking-wider text-white uppercase block leading-none">
                        Psyche Audit
                      </span>
                      <span className="text-[9px] font-mono text-purple-400 uppercase tracking-widest">
                        Tiefen-Charakteranalyse
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-mono text-cyan-300 uppercase px-2 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 flex items-center gap-1">
                      <Target className="w-2.5 h-2.5" />
                      <span>{result.modelAccuracy ?? 92}% Treffer</span>
                    </span>
                  </div>
                </div>

                {/* 🧠 PSYCHOMETER (GESUND VS. UNGESUND) */}
                <div className="p-3.5 rounded-2xl bg-black/60 border border-purple-500/30 backdrop-blur-md mb-3">
                  {/* Header & Stabilitäts-Score */}
                  <div className="flex items-center justify-between mb-2 pb-2 border-b border-white/5">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-300">
                        <Activity className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <span className="text-xs font-black text-white uppercase tracking-wider block leading-none">
                          Psychometer
                        </span>
                        <span className="text-[9px] text-zinc-400">
                          Psyche-Check: Gesund vs. Ungesund
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-xs font-black font-mono ${
                          psycho.stabilityScore >= 60 ? "text-emerald-400" : "text-rose-400"
                        }`}
                      >
                        {psycho.stabilityScore}% Stabilität
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                          psycho.dominantTrait.isHealthy
                            ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300"
                            : "bg-rose-500/15 border-rose-500/30 text-rose-300"
                        }`}
                      >
                        {psycho.dominantTrait.evaluation}
                      </span>
                    </div>
                  </div>

                  {/* Auffällige Charaktereigenschaft (z. B. Eifersucht, Kontrollsucht) */}
                  <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10 mb-2">
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <span className="font-bold text-white flex items-center gap-1">
                        <span>🔍 Eigenschaft:</span>
                        <span className="text-purple-300">{psycho.dominantTrait.traitName}</span>
                      </span>
                      <span
                        className={`font-mono text-[9px] font-bold px-1.5 py-0.5 rounded border ${
                          psycho.dominantTrait.isHealthy
                            ? "bg-emerald-500/20 border-emerald-500/30 text-emerald-300"
                            : "bg-rose-500/20 border-rose-500/30 text-rose-300"
                        }`}
                      >
                        {psycho.dominantTrait.isHealthy ? "✅ Gesund" : "⚠️ Ungesund / Toxisch"}
                      </span>
                    </div>

                    {/* Begründungs-Check: Kann die Person das begründen? */}
                    <div className="text-[10px] text-zinc-300 leading-snug mb-1">
                      <strong className="text-zinc-200">Begründung:</strong> {psycho.dominantTrait.reasoningAssessment}
                    </div>

                    {/* Psychologischer Befund */}
                    <p className="text-[10px] text-purple-200 leading-snug italic">
                      &ldquo;{psycho.dominantTrait.verdict}&rdquo;
                    </p>

                    {psycho.dominantTrait.chatEvidence && (
                      <div className="mt-1 text-[9px] text-zinc-400 font-mono">
                        💬 Beleg: &ldquo;{psycho.dominantTrait.chatEvidence}&rdquo;
                      </div>
                    )}
                  </div>

                  {/* Tiefenpsychologische Gesamtdiagnose */}
                  {psycho.psychologicalDiagnosis && (
                    <div className="text-[10px] text-zinc-400 border-t border-white/5 pt-1.5 flex items-start gap-1">
                      <span className="text-purple-400 font-bold shrink-0">Befund:</span>
                      <span className="italic">{psycho.psychologicalDiagnosis}</span>
                    </div>
                  )}
                </div>

                {/* USER CARD (Du) */}
                <div className="p-3 rounded-2xl bg-black/50 border border-pink-500/30 backdrop-blur-md mb-2.5">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-1.5">
                      <UserCheck className="w-4 h-4 text-pink-400" />
                      <span className="text-xs font-black text-white uppercase">
                        {result.characterAnalysis.user.nameOrRole || "Du"}
                      </span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-pink-500/15 border border-pink-500/30 text-[9px] font-mono text-pink-300 font-bold">
                      Bindung: {result.characterAnalysis.user.attachmentStyle}
                    </span>
                  </div>

                  {/* Archetype */}
                  <div className="mb-1.5">
                    <span className="text-[9px] font-mono text-zinc-400 uppercase block leading-none mb-0.5">
                      Archetyp:
                    </span>
                    <h4 className="text-xs sm:text-sm font-extrabold text-pink-300 leading-tight">
                      {result.characterAnalysis.user.archetype}
                    </h4>
                  </div>

                  {/* Communication & Intent */}
                  <p className="text-[11px] text-zinc-300 leading-snug mb-1">
                    <strong>Kommunikation:</strong> {result.characterAnalysis.user.communicationStyle}
                  </p>
                  <p className="text-[11px] text-rose-300 leading-snug italic">
                    <strong>Verstecktes Motiv:</strong> &ldquo;{result.characterAnalysis.user.hiddenIntent}&rdquo;
                  </p>
                </div>

                {/* PARTNER CARD (Er / Sie) */}
                <div className="p-3 rounded-2xl bg-black/50 border border-purple-500/30 backdrop-blur-md mb-2.5">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-1.5">
                      <Crosshair className="w-4 h-4 text-purple-400" />
                      <span className="text-xs font-black text-white uppercase">
                        {result.characterAnalysis.partner.nameOrRole || "Partner"}
                      </span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-purple-500/15 border border-purple-500/30 text-[9px] font-mono text-purple-300 font-bold">
                      Bindung: {result.characterAnalysis.partner.attachmentStyle}
                    </span>
                  </div>

                  {/* Archetype */}
                  <div className="mb-1.5">
                    <span className="text-[9px] font-mono text-zinc-400 uppercase block leading-none mb-0.5">
                      Archetyp:
                    </span>
                    <h4 className="text-xs sm:text-sm font-extrabold text-purple-300 leading-tight">
                      {result.characterAnalysis.partner.archetype}
                    </h4>
                  </div>

                  {/* Communication & Intent */}
                  <p className="text-[11px] text-zinc-300 leading-snug mb-1">
                    <strong>Kommunikation:</strong> {result.characterAnalysis.partner.communicationStyle}
                  </p>
                  <p className="text-[11px] text-purple-200 leading-snug italic">
                    <strong>Verstecktes Motiv:</strong> &ldquo;{result.characterAnalysis.partner.hiddenIntent}&rdquo;
                  </p>
                </div>
              </div>

              {/* Watermark Footer */}
              <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[10px] font-mono text-zinc-500">
                <span className="font-bold text-zinc-400">RedFlagRadar.app</span>
                <span className="text-purple-400 font-semibold">Personality Deep Dive 🧠</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="w-full max-w-[400px] mt-4 flex flex-col gap-2.5">
        {/* NEU: "Was soll ich antworten?" Smart-Reply Generator Button */}
        <button
          type="button"
          onClick={() => setIsReplyModalOpen(true)}
          className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-amber-400 via-pink-500 to-rose-600 hover:opacity-95 text-white font-black text-sm flex items-center justify-center gap-2 shadow-xl shadow-pink-500/30 active:scale-[0.98] transition-transform cursor-pointer"
        >
          <MessageSquareQuote className="w-5 h-5 text-white shrink-0" />
          <span>💬 Was soll ich antworten? (Antwort generieren)</span>
        </button>

        <button
          onClick={handleDownloadImage}
          disabled={isExporting}
          className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-pink-500 via-rose-500 to-purple-600 hover:opacity-95 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-xl shadow-pink-500/25 active:scale-[0.98] transition-transform"
        >
          <Download className="w-4 h-4" />
          <span>
            {isExporting
              ? "Generiere PNG..."
              : activeSection === "forecast"
              ? "Als Zukunfts-Orakel Story speichern (9:16 PNG)"
              : activeSection === "manipulation"
              ? "Als Gaslighting-Radar Story speichern (9:16 PNG)"
              : activeSection === "secrets"
              ? "Als Sneaky-Radar Story speichern (9:16 PNG)"
              : activeSection === "astro"
              ? "Als Astro-Match Story speichern (9:16 PNG)"
              : activeSection === "character"
              ? "Als Psyche-Story speichern (9:16 PNG)"
              : "Als Story-Bild speichern (9:16 PNG)"}
          </span>
        </button>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={handleShare}
            className="py-3 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-xs flex items-center justify-center gap-1.5 border border-white/10 active:scale-95 transition-all"
          >
            <Share2 className="w-4 h-4 text-pink-400" />
            <span>{copied ? "Link kopiert!" : "Ergebnis teilen"}</span>
          </button>

          <button
            onClick={onReset}
            className="py-3 px-3 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white font-semibold text-xs flex items-center justify-center gap-1.5 border border-white/5 active:scale-95 transition-all"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Neuen Chat scannen</span>
          </button>
        </div>
      </div>

      {/* Smart Reply Generator Modal */}
      <ReplyGeneratorModal
        isOpen={isReplyModalOpen}
        onClose={() => setIsReplyModalOpen(false)}
        result={result}
        persona={persona}
        customApiKey={customApiKey}
      />
    </div>
  );
};
