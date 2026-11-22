"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  Sparkles,
  Copy,
  Check,
  RotateCcw,
  MessageSquareQuote,
  Shield,
  Zap,
  Flame,
  Snowflake,
  Send,
  Share2,
} from "lucide-react";
import { AnalysisResult, SmartReply, UserPersona } from "@/types";
import { getOrGenerateSmartReplies } from "@/lib/replyGenerator";

interface ReplyGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  result: AnalysisResult;
  persona?: UserPersona;
  customApiKey?: string;
}

export const ReplyGeneratorModal: React.FC<ReplyGeneratorModalProps> = ({
  isOpen,
  onClose,
  result,
  persona,
  customApiKey,
}) => {
  const [replies, setReplies] = useState<SmartReply[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [autoCopyEnabled, setAutoCopyEnabled] = useState<boolean>(true);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Initialize replies
  useEffect(() => {
    if (isOpen && result) {
      const initial = getOrGenerateSmartReplies(result, persona);
      setReplies(initial);
      setSelectedIndex(0);
      setCopiedIndex(null);

      // Auto-copy first reply if auto-copy is on
      if (initial.length > 0 && autoCopyEnabled) {
        copyText(initial[0].replyText, 0, false);
      }
    }
  }, [isOpen, result]);

  if (!isOpen) return null;

  const copyText = async (text: string, index: number, showToast = true) => {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        setCopiedIndex(index);
        if (showToast) {
          setToastMessage("In Zwischenablage kopiert! 📋 Einfach in WhatsApp / Chat einfügen.");
          setTimeout(() => setToastMessage(null), 3000);
        }
        setTimeout(() => setCopiedIndex(null), 2500);
      }
    } catch (err) {
      console.error("Clipboard copy failed", err);
    }
  };

  const handleSelectReply = (index: number) => {
    setSelectedIndex(index);
    if (autoCopyEnabled && replies[index]) {
      copyText(replies[index].replyText, index, true);
    }
  };

  const handleRegenerate = async () => {
    setIsGenerating(true);
    setToastMessage(null);
    try {
      const response = await fetch("/api/generate-reply", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(customApiKey ? { "x-gemini-key": customApiKey } : {}),
        },
        body: JSON.stringify({
          verdict: result.verdict,
          advice: result.advice,
          redFlags: result.redFlags,
          partnerName: persona?.partnerName || result.characterAnalysis?.partner?.nameOrRole || "Partner",
          userName: persona?.userName || result.characterAnalysis?.user?.nameOrRole || "Du",
          relationshipType: persona?.relationshipType || "dating",
          customApiKey: customApiKey || undefined,
        }),
      });

      const data = await response.json();
      if (data.success && data.replies && data.replies.length > 0) {
        setReplies(data.replies);
        setSelectedIndex(0);
        if (autoCopyEnabled) {
          copyText(data.replies[0].replyText, 0, true);
        }
      } else {
        // Fallback: shuffle/regenerate local
        const refreshed = getOrGenerateSmartReplies(result, persona);
        setReplies(refreshed);
      }
    } catch (err) {
      console.error("Regenerate failed:", err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleShare = (text: string) => {
    if (navigator.share) {
      navigator.share({ text }).catch(() => {});
    } else {
      copyText(text, selectedIndex, true);
    }
  };

  const activeReply = replies[selectedIndex] || replies[0];

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "savage":
        return <Flame className="w-3.5 h-3.5 text-rose-400" />;
      case "mirror":
        return <Snowflake className="w-3.5 h-3.5 text-cyan-400" />;
      case "direct":
        return <Shield className="w-3.5 h-3.5 text-emerald-400" />;
      default:
        return <Sparkles className="w-3.5 h-3.5 text-amber-400" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "savage":
        return "border-rose-500/40 bg-rose-500/10 text-rose-300";
      case "mirror":
        return "border-cyan-500/40 bg-cyan-500/10 text-cyan-300";
      case "direct":
        return "border-emerald-500/40 bg-emerald-500/10 text-emerald-300";
      default:
        return "border-amber-500/40 bg-amber-500/10 text-amber-300";
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-lg bg-[#121218] border border-white/15 rounded-3xl p-5 sm:p-6 shadow-2xl flex flex-col max-h-[92vh] overflow-hidden">
        {/* Glow Accent */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-pink-500/20 rounded-full blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-white/10 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-pink-500/20 border border-pink-500/40 flex items-center justify-center text-pink-400">
              <MessageSquareQuote className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-black text-white uppercase tracking-wider leading-none">
                Was soll ich antworten?
              </h3>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                Perfekt abgestimmte Konter &amp; Antworten für diesen Chat
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Auto-Copy Toggle & Info Banner */}
        <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-white/[0.03] border border-white/10 mb-4 text-[11px]">
          <span className="text-zinc-300 flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span>Automatisch in Zwischenablage kopieren</span>
          </span>
          <button
            type="button"
            onClick={() => setAutoCopyEnabled(!autoCopyEnabled)}
            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border transition-colors ${
              autoCopyEnabled
                ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-300"
                : "bg-white/5 border-white/10 text-zinc-500"
            }`}
          >
            {autoCopyEnabled ? "✓ AKTIV" : "PAUSIERT"}
          </button>
        </div>

        {/* Toast Notification */}
        {toastMessage && (
          <div className="mb-3 px-3 py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 text-xs font-semibold flex items-center gap-2 animate-fade-in">
            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Reply Styles Selector (4 Categories) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 mb-4">
          {replies.map((rep, idx) => {
            const isSelected = selectedIndex === idx;
            return (
              <button
                key={rep.id || idx}
                type="button"
                onClick={() => handleSelectReply(idx)}
                className={`p-2 rounded-xl border text-left transition-all relative flex flex-col justify-between ${
                  isSelected
                    ? "bg-gradient-to-br from-pink-500/20 to-purple-600/20 border-pink-500 text-white shadow-lg shadow-pink-500/10"
                    : "bg-black/40 border-white/10 text-zinc-400 hover:text-white hover:border-white/20"
                }`}
              >
                <div className="flex items-center gap-1.5 mb-1">
                  {getCategoryIcon(rep.category)}
                  <span className="text-[10px] font-bold truncate">
                    {rep.label.split(" ")[1] || rep.label}
                  </span>
                </div>
                <span className="text-[9px] font-mono text-zinc-500 truncate block">
                  {isSelected ? "Ausgewählt" : "Wählen"}
                </span>
              </button>
            );
          })}
        </div>

        {/* ACTIVE REPLY SHOWCASE CARD */}
        {activeReply && (
          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            <div className="p-4 sm:p-5 rounded-2xl bg-black/60 border border-white/15 relative overflow-hidden flex flex-col justify-between">
              {/* Category Badge */}
              <div className="flex items-center justify-between mb-2.5">
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase border flex items-center gap-1.5 ${getCategoryColor(
                    activeReply.category
                  )}`}
                >
                  {getCategoryIcon(activeReply.category)}
                  <span>{activeReply.label}</span>
                </span>

                <span className="text-[9px] font-mono text-zinc-500">
                  Bereit zum Abschicken
                </span>
              </div>

              {/* The Reply Text (Big & Clear) */}
              <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10 my-2 font-sans text-sm sm:text-base text-zinc-100 font-medium leading-relaxed select-all">
                &ldquo;{activeReply.replyText}&rdquo;
              </div>

              {/* Strategy Reason */}
              {activeReply.strategyReason && (
                <div className="pt-2 text-[11px] text-zinc-400 flex items-start gap-1.5 border-t border-white/5">
                  <span className="text-pink-400 font-bold shrink-0">💡 Taktik:</span>
                  <span>{activeReply.strategyReason}</span>
                </div>
              )}
            </div>

            {/* Action Bar for the active Reply */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              {/* Primary Copy Button */}
              <button
                type="button"
                onClick={() => copyText(activeReply.replyText, selectedIndex, true)}
                className="py-3 px-3 rounded-xl bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-pink-500/20 active:scale-95 transition-all"
              >
                {copiedIndex === selectedIndex ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-300" />
                    <span>Kopiert! ✓</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>In Zwischenablage</span>
                  </>
                )}
              </button>

              {/* Share / WhatsApp Button */}
              <button
                type="button"
                onClick={() => handleShare(activeReply.replyText)}
                className="py-3 px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-white font-semibold text-xs flex items-center justify-center gap-2 active:scale-95 transition-all"
              >
                <Send className="w-4 h-4 text-pink-400" />
                <span>Im Chat teilen</span>
              </button>
            </div>
          </div>
        )}

        {/* Footer: Regenerate Button */}
        <div className="pt-3.5 border-t border-white/10 mt-3 flex items-center justify-between">
          <span className="text-[10px] text-zinc-500 font-mono">
            {persona?.userName || "Du"} ➔ {persona?.partnerName || "Partner"}
          </span>

          <button
            type="button"
            onClick={handleRegenerate}
            disabled={isGenerating}
            className="flex items-center gap-1.5 text-xs text-pink-400 hover:text-pink-300 font-bold px-3 py-1.5 rounded-lg bg-pink-500/10 hover:bg-pink-500/20 border border-pink-500/30 transition-all disabled:opacity-50"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${isGenerating ? "animate-spin" : ""}`} />
            <span>{isGenerating ? "Generiere..." : "Neue Antwort auswürfeln 🎲"}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
