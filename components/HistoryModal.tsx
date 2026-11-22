"use client";

import React, { useState } from "react";
import {
  X,
  History,
  Trash2,
  ToggleLeft,
  ToggleRight,
  Flame,
  MessageSquare,
  User,
  ArrowRight,
  Clock,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";
import { HistoryItem } from "@/types";
import {
  getHistory,
  deleteHistoryItem,
  clearAllHistory,
  isHistoryEnabled,
  setHistoryEnabled,
} from "@/lib/history";

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectChatResult: (item: HistoryItem) => void;
  onSelectProfileResult: (item: HistoryItem) => void;
}

export const HistoryModal: React.FC<HistoryModalProps> = ({
  isOpen,
  onClose,
  onSelectChatResult,
  onSelectProfileResult,
}) => {
  const [items, setItems] = useState<HistoryItem[]>(() => (isOpen ? getHistory() : []));
  const [enabled, setEnabled] = useState<boolean>(() => (isOpen ? isHistoryEnabled() : true));
  const [showConfirmClear, setShowConfirmClear] = useState(false);

  React.useEffect(() => {
    if (isOpen) {
      setItems(getHistory());
      setEnabled(isHistoryEnabled());
      setShowConfirmClear(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleToggleEnabled = () => {
    const nextState = !enabled;
    setEnabled(nextState);
    setHistoryEnabled(nextState);
  };

  const handleDeleteItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = deleteHistoryItem(id);
    setItems(updated);
  };

  const handleClearAll = () => {
    clearAllHistory();
    setItems([]);
    setShowConfirmClear(false);
  };

  const handleItemClick = (item: HistoryItem) => {
    if (item.type === "chat" && item.chatResult) {
      onSelectChatResult(item);
      onClose();
    } else if (item.type === "profile" && item.profileResult) {
      onSelectProfileResult(item);
      onClose();
    }
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString("de-DE", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-lg bg-[#121218] border border-white/15 rounded-3xl p-6 shadow-2xl shadow-pink-500/10 flex flex-col max-h-[88vh]">
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-pink-500/10 border border-pink-500/20 text-pink-400">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-white leading-none">
                Analyse-Verlauf
              </h3>
              <p className="text-[11px] text-zinc-400 mt-1">
                Lokal auf deinem Gerät im Browser gespeichert ({items.length})
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toggle: Verlauf aktivieren / deaktivieren */}
        <div className="flex items-center justify-between p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 mb-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <div>
              <span className="text-xs font-bold text-white block leading-tight">
                Verlauf speichern
              </span>
              <span className="text-[10px] text-zinc-400 block leading-tight mt-0.5">
                {enabled
                  ? "Aktiv: Ergebnisse bleiben auf diesem Gerät gespeichert."
                  : "Deaktiviert: Zukünftige Ergebnisse werden nicht gesichert."}
              </span>
            </div>
          </div>

          <button
            onClick={handleToggleEnabled}
            className="text-zinc-300 hover:text-white transition-colors"
            title={enabled ? "Verlauf deaktivieren" : "Verlauf aktivieren"}
          >
            {enabled ? (
              <ToggleRight className="w-8 h-8 text-pink-500" />
            ) : (
              <ToggleLeft className="w-8 h-8 text-zinc-500" />
            )}
          </button>
        </div>

        {/* List of History Items */}
        <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 min-h-[220px]">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center text-zinc-500">
              <History className="w-10 h-10 mb-2.5 opacity-30 text-zinc-400" />
              <p className="text-xs font-semibold text-zinc-400">Noch keine Analysen im Verlauf</p>
              <p className="text-[11px] text-zinc-600 max-w-xs mt-1">
                Sobald du einen Chat oder ein Profil analysierst, erscheint das Ergebnis hier zum Wiederaufrufen.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                onClick={() => handleItemClick(item)}
                className="p-3.5 rounded-2xl bg-black/40 hover:bg-white/[0.05] border border-white/10 hover:border-pink-500/40 flex items-center justify-between gap-3 cursor-pointer transition-all group"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${
                      item.type === "chat"
                        ? "bg-pink-500/10 border-pink-500/30 text-pink-400"
                        : "bg-purple-500/10 border-purple-500/30 text-purple-400"
                    }`}
                  >
                    {item.type === "chat" ? (
                      <MessageSquare className="w-4 h-4" />
                    ) : (
                      <User className="w-4 h-4" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-0.5">
                      <span className="text-xs font-black text-white break-words">
                        {item.title}
                      </span>
                      <span className="text-[9px] font-mono text-zinc-500 flex items-center gap-1">
                        <Clock className="w-2.5 h-2.5" />
                        {formatDate(item.timestamp)}
                      </span>
                    </div>

                    <p className="text-[11px] text-zinc-400 break-words leading-tight">
                      {item.subtitle}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {/* Accuracy Badge */}
                  {item.modelAccuracy && (
                    <span className="hidden sm:inline-block px-1.5 py-0.5 rounded-full text-[9px] font-mono text-cyan-300 bg-cyan-500/10 border border-cyan-500/20">
                      🎯 {item.modelAccuracy}%
                    </span>
                  )}

                  {/* Score Badge */}
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${
                      item.type === "chat"
                        ? item.score >= 70
                          ? "bg-rose-500/20 text-rose-300 border-rose-500/40"
                          : "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                        : "bg-purple-500/20 text-purple-300 border-purple-500/40"
                    }`}
                  >
                    {item.type === "chat" ? `${item.score}%` : `${item.score > 0 ? "+" : ""}${item.score}`}
                  </span>

                  {/* Delete Single Item */}
                  <button
                    onClick={(e) => handleDeleteItem(item.id, e)}
                    className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-white/10 transition-colors"
                    title="Diesen Eintrag löschen"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Actions: Alles Löschen */}
        {items.length > 0 && (
          <div className="pt-4 border-t border-white/10 mt-3 flex items-center justify-between">
            {showConfirmClear ? (
              <div className="flex items-center gap-2 w-full justify-between animate-fade-in">
                <span className="text-xs text-rose-300 font-semibold flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                  Wirklich alle Einträge löschen?
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={handleClearAll}
                    className="py-1.5 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs"
                  >
                    Ja, löschen
                  </button>
                  <button
                    onClick={() => setShowConfirmClear(false)}
                    className="py-1.5 px-3 rounded-xl bg-white/10 text-white text-xs"
                  >
                    Abbrechen
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowConfirmClear(true)}
                className="text-xs text-zinc-500 hover:text-rose-400 flex items-center gap-1.5 font-semibold transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Gesamten Verlauf leeren</span>
              </button>
            )}

            <button
              onClick={onClose}
              className="py-2 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold transition-all ml-auto"
            >
              Schließen
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
