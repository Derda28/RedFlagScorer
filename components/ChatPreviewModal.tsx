"use client";

import React from "react";
import {
  ArrowLeftRight,
  CheckCircle2,
  AlertTriangle,
  User,
  Users2,
  Sparkles,
  Zap,
  Info,
} from "lucide-react";
import { ChatPreviewMessage, UserPersona } from "@/types";

interface ChatPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (updatedPersona: UserPersona, updatedSnippet?: string) => void;
  messages: ChatPreviewMessage[];
  persona: UserPersona;
  onPersonaChange: (newPersona: UserPersona) => void;
  isLoading?: boolean;
}

export const ChatPreviewModal: React.FC<ChatPreviewModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  messages,
  persona,
  onPersonaChange,
  isLoading,
}) => {
  const isSwapped = persona.swapSides || persona.userBubbleSide === "left";

  const toggleSwapSides = () => {
    const nextSwapped = !isSwapped;
    onPersonaChange({
      ...persona,
      swapSides: nextSwapped,
      userBubbleSide: nextSwapped ? "left" : "right",
    });
  };

  if (!isOpen) return null;

  const userName = persona.userName?.trim() || "Du (Hauptperson)";
  const partnerName = persona.partnerName?.trim() || "Chatpartner";

  // Wer ist links, wer ist rechts?
  // Normal: Links = Partner, Rechts = Du
  // Swapped: Links = Du, Rechts = Partner
  const leftPartyName = isSwapped ? userName : partnerName;
  const rightPartyName = isSwapped ? partnerName : userName;
  const leftPartyRole = isSwapped ? "Hauptperson (Du)" : "Chatpartner";
  const rightPartyRole = isSwapped ? "Chatpartner" : "Hauptperson (Du)";

  // Baue kuratiertes Snippet mit expliziter Zuordnung
  const buildCuratedSnippet = () => {
    return messages
      .slice(-30)
      .map((msg) => {
        // Berechne wer die Nachricht schreibt
        // Ursprünglich: msg.isUser = true (grün)
        const isMsgFromMainUser = isSwapped ? !msg.isUser : msg.isUser;
        const sender = isMsgFromMainUser ? userName : partnerName;
        return `${sender}: ${msg.text}`;
      })
      .join("\n");
  };

  const handleProceed = () => {
    const updatedSnippet = buildCuratedSnippet();
    onConfirm(
      {
        ...persona,
        swapSides: isSwapped,
        userBubbleSide: isSwapped ? "left" : "right",
      },
      updatedSnippet
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-[#0e1015] border border-white/15 rounded-[28px] shadow-2xl flex flex-col overflow-hidden max-h-[92vh]">
        {/* Header */}
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <Users2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-white flex items-center gap-1.5">
                <span>Wer hat was geschrieben? (Rollen-Check)</span>
                <span className="text-[10px] font-mono uppercase bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-500/30">
                  Wichtig
                </span>
              </h3>
              <p className="text-[11px] text-zinc-400">
                Prüfe kurz, ob deine Nachrichten auf der richtigen Seite liegen.
              </p>
            </div>
          </div>
        </div>

        {/* Swap Control Banner */}
        <div className="px-5 py-3 bg-emerald-950/30 border-b border-emerald-500/20 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-left">
            <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 shrink-0">
              <Info className="w-4 h-4" />
            </div>
            <div className="text-[11px] leading-snug text-zinc-300">
              <span className="text-white font-bold block">
                {isSwapped
                  ? `Umgekehrt: Deine Nachrichten sind links (grau)`
                  : `Normal: Deine Nachrichten sind rechts (grün)`}
              </span>
              <span className="text-zinc-400 text-[10px]">
                {isSwapped
                  ? `Grüne Blasen = ${partnerName} • Graue Blasen = Du (${userName})`
                  : `Grüne Blasen = Du (${userName}) • Graue Blasen = ${partnerName}`}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleSwapSides}
            className="w-full sm:w-auto py-2 px-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:opacity-95 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 active:scale-95 transition-all shrink-0 cursor-pointer"
          >
            <ArrowLeftRight className="w-4 h-4" />
            <span>Rollen umkehren</span>
          </button>
        </div>

        {/* WhatsApp-Style Chat Mock Preview Container */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#0b141a] relative">
          {/* Subtle WhatsApp Wallpaper Pattern Background */}
          <div className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(#ffffff_1px,transparent_1px)] bg-[size:16px_16px] pointer-events-none" />

          {/* Chat Header inside phone preview */}
          <div className="flex items-center justify-between py-1.5 px-3 rounded-xl bg-[#1f2c34] text-[11px] border border-white/5 sticky top-0 z-10 shadow-md">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-zinc-600 flex items-center justify-center text-white text-[10px] font-bold">
                {partnerName.charAt(0).toUpperCase()}
              </div>
              <div>
                <span className="text-white font-bold block leading-none">{partnerName}</span>
                <span className="text-[9px] text-zinc-400 leading-none">
                  {leftPartyRole === "Chatpartner" ? "Gegenüber (Links)" : "Gegenüber (Rechts)"}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-[10px] font-mono text-zinc-400">
              <span>{userName} (Du)</span>
            </div>
          </div>

          {/* Bubble List */}
          {messages.length === 0 ? (
            <div className="text-center py-10 text-xs text-zinc-500">
              Keine Chat-Nachrichten für die Vorschau gefunden.
            </div>
          ) : (
            messages.slice(-15).map((msg, idx) => {
              // msg.isUser = normal rechts (grün)
              // Wenn swapped, dreht sich die Seite um!
              const showOnRight = isSwapped ? !msg.isUser : msg.isUser;
              const senderLabel = showOnRight ? rightPartyName : leftPartyName;

              return (
                <div
                  key={msg.id || idx}
                  className={`flex flex-col ${
                    showOnRight ? "items-end" : "items-start"
                  }`}
                >
                  <span className="text-[9px] font-semibold text-zinc-500 mb-0.5 px-1">
                    {senderLabel}
                  </span>

                  <div
                    className={`max-w-[82%] px-3 py-2 rounded-2xl text-xs leading-relaxed shadow-sm relative ${
                      showOnRight
                        ? "bg-[#005c4b] text-white rounded-tr-none"
                        : "bg-[#202c33] text-zinc-100 rounded-tl-none"
                    }`}
                  >
                    <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                    {msg.time && (
                      <span className="text-[9px] text-zinc-400/80 float-right mt-1 ml-2 font-mono">
                        {msg.time.split(" ")[1] || msg.time}
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-[#12141a] border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-left text-[11px] text-zinc-400 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              Sieht alles richtig aus? Klicke auf <strong>Auswertung starten</strong>.
            </span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 font-semibold text-xs border border-white/10 transition-colors w-1/3 sm:w-auto"
            >
              Abbrechen
            </button>

            <button
              type="button"
              onClick={handleProceed}
              disabled={isLoading}
              className="flex-1 sm:flex-initial py-2.5 px-5 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:opacity-95 text-white font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl shadow-emerald-500/25 active:scale-95 transition-transform"
            >
              <Zap className="w-4 h-4 fill-white" />
              <span>{isLoading ? "Analysiere..." : "Auswertung starten"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
