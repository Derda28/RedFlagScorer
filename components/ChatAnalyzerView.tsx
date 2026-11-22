"use client";

import React, { useRef, useState } from "react";
import {
  UploadCloud,
  Camera,
  FileText,
  Images,
  ClipboardPaste,
  ShieldCheck,
  Zap,
  Flame,
  Sparkles,
  ArrowRight,
  ExternalLink,
  X,
  Plus,
  HelpCircle,
  Target,
  Eye,
  ArrowLeftRight,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { PRESET_CHATS } from "@/lib/presets";
import { PresetChat, WhatsAppMetrics, UserPersona, ChatPreviewMessage } from "@/types";
import { extractTextFromWhatsAppFile, parseWhatsAppChat } from "@/lib/whatsappParser";
import { PersonaSelector } from "@/components/PersonaSelector";
import { ChatPreviewModal } from "@/components/ChatPreviewModal";
import { calculateModelAccuracy } from "@/lib/accuracy";
import { compressScreenshot } from "@/lib/imageCompressor";

interface ChatAnalyzerViewProps {
  onAnalyzeImages: (
    images: { base64Data: string; mimeType: string }[],
    persona?: UserPersona
  ) => void;
  onAnalyzeText: (
    text: string,
    metricsContext?: string,
    persona?: UserPersona
  ) => void;
  onPresetSelected: (preset: PresetChat) => void;
  isLoading: boolean;
  persona: UserPersona;
  onPersonaChange: (persona: UserPersona) => void;
}

type ChatInputTab = "whatsapp" | "screenshots" | "text";

export const ChatAnalyzerView: React.FC<ChatAnalyzerViewProps> = ({
  onAnalyzeImages,
  onAnalyzeText,
  onPresetSelected,
  isLoading,
  persona,
  onPersonaChange,
}) => {
  const [activeTab, setActiveTab] = useState<ChatInputTab>("screenshots");
  const [isWhatsAppGuideOpen, setIsWhatsAppGuideOpen] = useState(false);
  const [guidePlatform, setGuidePlatform] = useState<"apple" | "android">("apple");

  const accuracy = calculateModelAccuracy(persona);

  // State for Multi-Screenshots
  const [selectedImages, setSelectedImages] = useState<
    { base64Data: string; mimeType: string }[]
  >([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  // State for WhatsApp File
  const whatsappFileRef = useRef<HTMLInputElement>(null);
  const [parsedMetrics, setParsedMetrics] = useState<WhatsAppMetrics | null>(null);
  const [rawWhatsAppData, setRawWhatsAppData] = useState<string>("");
  const [isParsingWhatsApp, setIsParsingWhatsApp] = useState(false);

  // State for Direct Text
  const [directText, setDirectText] = useState("");

  // State for WhatsApp Preview & Party Swap Modal
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [previewMessages, setPreviewMessages] = useState<ChatPreviewMessage[]>([]);

  // Handle Multi-Screenshot upload with client-side compression for speed
  const handleImageFiles = async (files: FileList | null) => {
    if (!files) return;
    const remainingSlots = 5 - selectedImages.length;
    if (remainingSlots <= 0) {
      alert("Maximal 5 Screenshots gleichzeitig möglich.");
      return;
    }

    const filesToProcess = Array.from(files).slice(0, remainingSlots);

    for (const file of filesToProcess) {
      if (!file.type.startsWith("image/")) continue;
      try {
        const compressed = await compressScreenshot(file);
        if (compressed.base64Data) {
          setSelectedImages((prev) => [...prev, compressed]);
        }
      } catch (err) {
        console.error("Fehler beim Komprimieren:", err);
      }
    }
  };

  const removeImage = (index: number) => {
    setSelectedImages((prev) => prev.filter((_, i) => i !== index));
  };

  // Reset all user inputs, uploaded chats, metrics and preview
  const handleResetAll = () => {
    onPersonaChange({
      userName: "",
      userGender: undefined,
      userAge: undefined,
      relationshipType: undefined,
      partnerName: "",
      partnerGender: undefined,
      toneStyle: undefined,
      userZodiac: undefined,
      partnerZodiac: undefined,
    });
    setSelectedImages([]);
    setParsedMetrics(null);
    setRawWhatsAppData("");
    setDirectText("");
    setPreviewMessages([]);
  };

  // Helper to extract messages from raw text if parsedMetrics has none
  const generatePreviewFromText = (raw: string): ChatPreviewMessage[] => {
    const lines = raw.split(/\r?\n/).filter((l) => l.trim().length > 0);
    const msgs: ChatPreviewMessage[] = [];
    lines.slice(-30).forEach((line, idx) => {
      const match = line.match(/^([^:]+):\s*(.*)$/);
      if (match) {
        msgs.push({
          id: `preview_${idx}`,
          senderName: match[1].trim(),
          text: match[2].trim(),
          isUser: idx % 2 === 1, // Alternating fallback
        });
      } else {
        msgs.push({
          id: `preview_${idx}`,
          senderName: idx % 2 === 1 ? (persona.userName || "Du") : (persona.partnerName || "Partner"),
          text: line.trim(),
          isUser: idx % 2 === 1,
        });
      }
    });
    return msgs;
  };

  // Handle WhatsApp .txt / .zip upload
  const handleWhatsAppUpload = async (file: File) => {
    try {
      setIsParsingWhatsApp(true);
      const text = await extractTextFromWhatsAppFile(file);
      const metrics = parseWhatsAppChat(text);
      setRawWhatsAppData(text);
      setParsedMetrics(metrics);

      // Populate preview messages and automatically open modal for user verification
      const msgs = metrics.parsedMessages && metrics.parsedMessages.length > 0
        ? metrics.parsedMessages
        : generatePreviewFromText(text);
      setPreviewMessages(msgs);
      setIsPreviewModalOpen(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Fehler beim Lesen der Datei.";
      alert(msg);
    } finally {
      setIsParsingWhatsApp(false);
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto px-4 py-4 flex flex-col items-center text-center">
      {/* Badge */}
      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-zinc-300 text-xs font-semibold uppercase tracking-wider mb-4">
        <Flame className="w-3.5 h-3.5 text-rose-400 fill-rose-500/20" />
        <span>Chat- &amp; Beziehungsanalyse</span>
        <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
        <span className="text-zinc-400">WhatsApp, Instagram, iMessage, Snapchat &amp; Co.</span>
      </div>

      {/* Main Punchy Hook */}
      <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white mb-2 leading-[1.15]">
        Füge deinen Chat ein.
        <br />
        <span className="bg-gradient-to-r from-rose-400 via-pink-400 to-amber-300 bg-clip-text text-transparent">
          Erkenne Warnsignale, Absichten &amp; Balance.
        </span>
      </h1>

      <p className="text-zinc-400 text-xs sm:text-sm max-w-md mb-6 leading-relaxed">
        Erkenne einseitiges Interesse, unehrliche Absichten und geheime Dynamiken – objektiv analysiert und auf den Punkt gebracht.
      </p>

      {/* STEP 1: WER BIST DU? (Name & Geschlecht der Hauptperson) */}
      <PersonaSelector
        persona={persona}
        onChange={onPersonaChange}
        onReset={handleResetAll}
      />

      {/* 3 Input Tabs Switcher */}
      <div className="w-full grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-[#121218] border border-white/10 mb-6">
        <button
          onClick={() => setActiveTab("screenshots")}
          className={`py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
            activeTab === "screenshots"
              ? "bg-white/10 text-white shadow-md border border-white/15"
              : "text-zinc-400 hover:text-white"
          }`}
        >
          <Images className="w-3.5 h-3.5 text-pink-400" />
          <span>Screenshots</span>
        </button>

        <button
          onClick={() => setActiveTab("whatsapp")}
          className={`py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
            activeTab === "whatsapp"
              ? "bg-white/10 text-white shadow-md border border-white/15"
              : "text-zinc-400 hover:text-white"
          }`}
        >
          <FileText className="w-3.5 h-3.5 text-emerald-400" />
          <span>WhatsApp Export</span>
        </button>

        <button
          onClick={() => setActiveTab("text")}
          className={`py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
            activeTab === "text"
              ? "bg-white/10 text-white shadow-md border border-white/15"
              : "text-zinc-400 hover:text-white"
          }`}
        >
          <ClipboardPaste className="w-3.5 h-3.5 text-cyan-400" />
          <span>Direkt-Text</span>
        </button>
      </div>

      {/* ======================================================== */}
      {/* TAB A: MULTI-SCREENSHOTS (1-5 BILDER)                     */}
      {/* ======================================================== */}
      {activeTab === "screenshots" && (
        <div className="w-full flex flex-col items-center">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => handleImageFiles(e.target.files)}
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => handleImageFiles(e.target.files)}
          />

          {/* Upload Drop Zone / Image Previews */}
          {selectedImages.length === 0 ? (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="w-full relative overflow-hidden rounded-3xl border-2 border-dashed border-white/15 hover:border-pink-500/50 bg-[#121218]/90 hover:bg-[#151520] backdrop-blur-xl p-8 sm:p-10 flex flex-col items-center justify-center cursor-pointer transition-all duration-300"
            >
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-b from-zinc-800 to-zinc-900 border border-white/15 flex items-center justify-center text-pink-400 mb-4 shadow-inner">
                <UploadCloud className="w-8 h-8" />
              </div>
              <h3 className="text-base font-bold text-white mb-1">
                Screenshots hier ablegen (1–5 Bilder)
              </h3>
              <p className="text-xs text-zinc-400 max-w-xs mb-5">
                WhatsApp, Instagram, iMessage, Snapchat &amp; weitere Messenger
              </p>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    fileInputRef.current?.click();
                  }}
                  className="py-2.5 px-4 rounded-xl bg-pink-500 hover:bg-pink-600 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-lg shadow-pink-500/25 active:scale-95"
                >
                  <UploadCloud className="w-4 h-4" />
                  <span>Bilder wählen</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    cameraInputRef.current?.click();
                  }}
                  className="py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-xs flex items-center gap-1.5 border border-white/10 active:scale-95"
                >
                  <Camera className="w-4 h-4 text-pink-400" />
                  <span>Kamera</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="w-full bg-[#121218] border border-white/10 rounded-3xl p-5">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold text-zinc-300">
                  Ausgewählte Screenshots ({selectedImages.length}/5)
                </span>
                {selectedImages.length < 5 && (
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-1 text-xs text-pink-400 hover:underline font-semibold"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Weitere hinzufügen</span>
                  </button>
                )}
              </div>

              {/* Grid of uploaded images */}
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5 mb-5">
                {selectedImages.map((img, idx) => (
                  <div
                    key={idx}
                    className="relative aspect-[9/16] rounded-xl overflow-hidden border border-white/20 group"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img.base64Data}
                      alt={`Screenshot ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <button
                      onClick={() => removeImage(idx)}
                      className="absolute top-1 right-1 p-1 rounded-full bg-black/80 text-white hover:bg-rose-600 transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Live Accuracy Pre-Check */}
              <div className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-black/60 border border-white/10 mb-3 text-[11px]">
                <span className="text-zinc-300 flex items-center gap-1.5 font-medium">
                  <Target className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Modell-Richtigkeit:</span>
                </span>
                <span className="font-mono font-bold text-cyan-300">
                  {accuracy.score}% ({accuracy.level})
                </span>
              </div>

              {/* Ready Badge & Start Button */}
              <div className="flex items-center gap-2 p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-bold mb-3 text-left">
                <span className="text-base">✅</span>
                <div>
                  <span className="block font-bold">Screenshots bereit ({selectedImages.length}/5)</span>
                  <span className="text-[10px] text-zinc-400 font-normal">Trage oben bei Bedarf noch Name &amp; Beziehung ein – danach hier starten:</span>
                </div>
              </div>

              <button
                onClick={() => onAnalyzeImages(selectedImages, persona)}
                disabled={isLoading}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 text-white font-extrabold text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl shadow-rose-500/25 active:scale-95 transition-transform cursor-pointer"
              >
                <Zap className="w-4 h-4 fill-white" />
                <span>Jetzt Analyse starten ✅ ({selectedImages.length} Bilder)</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB B: WHATSAPP EXPORT (.TXT / .ZIP)                      */}
      {/* ======================================================== */}
      {activeTab === "whatsapp" && (
        <div className="w-full flex flex-col items-center">
          <input
            ref={whatsappFileRef}
            type="file"
            accept=".txt,.zip"
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.[0]) handleWhatsAppUpload(e.target.files[0]);
            }}
          />

          {!parsedMetrics ? (
            <div className="w-full flex flex-col gap-4">
              {/* Drop Area */}
              <div
                onClick={() => whatsappFileRef.current?.click()}
                className="w-full relative overflow-hidden rounded-3xl border-2 border-dashed border-emerald-500/30 hover:border-emerald-500/60 bg-[#121218]/90 hover:bg-[#151a1e] backdrop-blur-xl p-8 flex flex-col items-center justify-center cursor-pointer transition-all"
              >
                <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-3 shadow-inner">
                  <FileText className="w-7 h-7" />
                </div>
                <h3 className="text-base font-bold text-white mb-1">
                  WhatsApp Exportdatei (.txt oder .zip) ablegen
                </h3>
                <p className="text-xs text-zinc-400 max-w-xs mb-4">
                  Wird auf deinem Gerät sicher entpackt und sofort vorgeparst
                </p>
                <button
                  type="button"
                  className="py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-lg shadow-emerald-500/25"
                >
                  <UploadCloud className="w-4 h-4" />
                  <span>Export-Datei auswählen</span>
                </button>
              </div>

              {/* Collapsible WhatsApp Guide */}
              <div className="w-full rounded-2xl bg-white/[0.03] border border-white/10 text-left overflow-hidden">
                <button
                  type="button"
                  onClick={() => setIsWhatsAppGuideOpen(!isWhatsAppGuideOpen)}
                  className="w-full p-3.5 flex items-center justify-between text-xs font-bold text-white hover:bg-white/[0.02] transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-1.5">
                    <HelpCircle className="w-4 h-4 text-emerald-400" />
                    <span>So exportierst du den Chat in WhatsApp</span>
                  </span>
                  <div className="flex items-center gap-2">
                    <a
                      href="whatsapp://"
                      onClick={(e) => e.stopPropagation()}
                      className="text-[11px] font-semibold text-emerald-400 hover:underline flex items-center gap-1"
                    >
                      <span>WhatsApp öffnen</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    {isWhatsAppGuideOpen ? (
                      <ChevronUp className="w-4 h-4 text-zinc-400" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-zinc-400" />
                    )}
                  </div>
                </button>

                {isWhatsAppGuideOpen && (
                  <div className="px-4 pb-4 pt-2 border-t border-white/5 animate-fade-in">
                    {/* Platform Selector: iPhone (Apple) vs. Android */}
                    <div className="flex gap-1.5 p-1 rounded-xl bg-black/40 border border-white/10 mb-3">
                      <button
                        type="button"
                        onClick={() => setGuidePlatform("apple")}
                        className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                          guidePlatform === "apple"
                            ? "bg-white/15 text-white shadow-sm"
                            : "text-zinc-400 hover:text-white"
                        }`}
                      >
                        <span>🍎</span>
                        <span>iPhone (Apple iOS)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setGuidePlatform("android")}
                        className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                          guidePlatform === "android"
                            ? "bg-white/15 text-white shadow-sm"
                            : "text-zinc-400 hover:text-white"
                        }`}
                      >
                        <span>🤖</span>
                        <span>Android</span>
                      </button>
                    </div>

                    {guidePlatform === "apple" ? (
                      <ol className="text-xs text-zinc-300 space-y-1.5 list-decimal list-inside leading-relaxed">
                        <li>Öffne WhatsApp auf deinem iPhone und wähle den Chat aus.</li>
                        <li>Tippe ganz oben auf den <strong>Namen des Kontakts</strong>.</li>
                        <li>Scrolle ganz nach unten und tippe auf <strong>Chat exportieren</strong>.</li>
                        <li>Wähle zwingend <strong>Ohne Medien</strong>.</li>
                        <li>Tippe auf <strong>In Dateien sichern</strong> (oder teile die Datei direkt hierher).</li>
                      </ol>
                    ) : (
                      <ol className="text-xs text-zinc-300 space-y-1.5 list-decimal list-inside leading-relaxed">
                        <li>Öffne WhatsApp auf deinem Android-Gerät und gehe in den Chat.</li>
                        <li>Tippe oben rechts auf die <strong>3 Punkte (⋮)</strong>.</li>
                        <li>Wähle <strong>Mehr</strong> &gt; <strong>Chat exportieren</strong>.</li>
                        <li>Wähle zwingend <strong>Ohne Medien</strong>.</li>
                        <li>Wähle die heruntergeladene <strong>.txt</strong> oder <strong>.zip</strong> Datei hier aus.</li>
                      </ol>
                    )}
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Parsed WhatsApp Preview Card */
            <div className="w-full bg-[#121218] border border-emerald-500/30 rounded-3xl p-5 text-left">
              <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 block">
                    WhatsApp Export Erkannt
                  </span>
                  <h3 className="text-base font-bold text-white">
                    {parsedMetrics.totalMessages} Nachrichten ({parsedMetrics.dateRange})
                  </h3>
                </div>
                <button
                  onClick={() => setParsedMetrics(null)}
                  className="text-xs text-zinc-400 hover:text-white"
                >
                  Zurücksetzen
                </button>
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-2 gap-2 mb-4">
                <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10">
                  <span className="text-[10px] font-mono text-zinc-400 block mb-0.5">
                    Chat-Balance
                  </span>
                  <span className="text-xs font-bold text-white block">
                    {parsedMetrics.ratioString}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10">
                  <span className="text-[10px] font-mono text-zinc-400 block mb-0.5">
                    Nacht-Nachrichten (23-05 Uhr)
                  </span>
                  <span className="text-xs font-bold text-amber-400 block">
                    {parsedMetrics.nightMessagesCount} Nachrichten
                  </span>
                </div>
              </div>

              {/* Sample preview snippet */}
              <div className="p-3 rounded-xl bg-black/60 border border-white/10 font-mono text-[11px] text-zinc-300 max-h-36 overflow-y-auto mb-3 leading-relaxed whitespace-pre-line">
                {parsedMetrics.previewSnippet}
              </div>

              {/* NEU: Vorschau & Parteien-Check Button */}
              <button
                type="button"
                onClick={() => {
                  const msgs = parsedMetrics.parsedMessages && parsedMetrics.parsedMessages.length > 0
                    ? parsedMetrics.parsedMessages
                    : generatePreviewFromText(rawWhatsAppData || parsedMetrics.previewSnippet);
                  setPreviewMessages(msgs);
                  setIsPreviewModalOpen(true);
                }}
                className="w-full py-2.5 px-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 font-bold text-xs flex items-center justify-center gap-2 mb-3 transition-colors cursor-pointer"
              >
                <Eye className="w-4 h-4" />
                <span>📱 WhatsApp-Vorschau ansehen & Parteien tauschen</span>
              </button>

              {/* Live Accuracy Pre-Check */}
              <div className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-black/60 border border-white/10 mb-3 text-[11px]">
                <span className="text-zinc-300 flex items-center gap-1.5 font-medium">
                  <Target className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Modell-Richtigkeit:</span>
                </span>
                <span className="font-mono font-bold text-emerald-300">
                  {accuracy.score}% ({accuracy.level})
                </span>
              </div>

              {/* Ready Badge & Start Button */}
              <div className="flex items-center gap-2 p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-bold mb-3 text-left">
                <span className="text-base">✅</span>
                <div>
                  <span className="block font-bold">WhatsApp-Chat bereit</span>
                  <span className="text-[10px] text-zinc-400 font-normal">Trage oben bei Bedarf noch Name &amp; Beziehung ein – danach hier starten:</span>
                </div>
              </div>

              <button
                onClick={() =>
                  onAnalyzeText(
                    parsedMetrics.previewSnippet,
                    `WhatsApp-Statistiken: ${parsedMetrics.totalMessages} Nachrichten total, Verhältnis: ${parsedMetrics.ratioString}, Nacht-Nachrichten: ${parsedMetrics.nightMessagesCount}, Zeitraum: ${parsedMetrics.dateRange}`,
                    persona
                  )
                }
                disabled={isLoading}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-extrabold text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl shadow-emerald-500/25 active:scale-95 transition-transform cursor-pointer"
              >
                <Zap className="w-4 h-4 fill-white" />
                <span>Jetzt Analyse starten ✅</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB C: DIREKT-TEXT (COPY & PASTE)                        */}
      {/* ======================================================== */}
      {activeTab === "text" && (
        <div className="w-full flex flex-col items-center">
          <div className="w-full p-4 rounded-3xl bg-[#121218] border border-white/10 flex flex-col gap-3">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Füge Chat-Auszüge direkt hier ein:</span>
              <span>{directText.length} Zeichen</span>
            </div>

            <textarea
              rows={7}
              placeholder="Beispiel:
Du (14:32): Hey, Lust morgen auf Coffee?
Er (20:45): haha ja safe
Du (20:46): Wann passt es dir?
Er: (Keine Antwort mehr...)"
              value={directText}
              onChange={(e) => setDirectText(e.target.value)}
              className="w-full p-3.5 rounded-xl bg-black/60 border border-white/10 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-cyan-400 font-mono leading-relaxed resize-none"
            />

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={async () => {
                  try {
                    const text = await navigator.clipboard.readText();
                    setDirectText(text);
                  } catch (e) {
                    alert("Konnte nicht auf die Zwischenablage zugreifen.");
                  }
                }}
                className="py-2 px-3 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 text-xs font-semibold flex items-center gap-1.5 border border-white/10"
              >
                <ClipboardPaste className="w-3.5 h-3.5 text-cyan-400" />
                <span>Aus Zwischenablage einfügen</span>
              </button>

              {directText && (
                <button
                  type="button"
                  onClick={() => setDirectText("")}
                  className="text-xs text-zinc-500 hover:text-red-400"
                >
                  Löschen
                </button>
              )}
            </div>

            {/* Live Accuracy Pre-Check */}
            <div className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-black/60 border border-white/10 mt-3 mb-1 text-[11px]">
              <span className="text-zinc-300 flex items-center gap-1.5 font-medium">
                <Target className="w-3.5 h-3.5 text-cyan-400" />
                <span>Modell-Richtigkeit:</span>
              </span>
              <span className="font-mono font-bold text-cyan-300">
                {accuracy.score}% ({accuracy.level})
              </span>
            </div>

            <div className="flex gap-2 mt-2">
              <button
                type="button"
                onClick={() => {
                  const msgs = generatePreviewFromText(directText);
                  setPreviewMessages(msgs);
                  setIsPreviewModalOpen(true);
                }}
                disabled={directText.trim().length < 10}
                className="py-3.5 px-3 rounded-xl bg-white/10 hover:bg-white/15 disabled:opacity-40 text-white font-bold text-xs flex items-center justify-center gap-1.5 border border-white/10 active:scale-95 transition-all"
                title="Vorschau & Parteien prüfen"
              >
                <Eye className="w-4 h-4 text-cyan-400" />
                <span>Vorschau</span>
              </button>

              <button
                onClick={() => onAnalyzeText(directText, undefined, persona)}
                disabled={isLoading || directText.trim().length < 10}
                className="flex-1 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 disabled:opacity-50 text-white font-extrabold text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl shadow-cyan-500/25 active:scale-95 transition-transform"
              >
                <Zap className="w-4 h-4 fill-white" />
                <span>Text analysieren</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Trust & Privacy Badge */}
      <div className="mt-4 flex items-center gap-2 text-[11px] text-zinc-400 bg-white/5 border border-white/10 px-4 py-2 rounded-full">
        <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
        <span>
          <strong>100% vertraulich:</strong> Chats werden im flüchtigen RAM ausgewertet und niemals gespeichert.
        </span>
      </div>

      {/* 1-Click Demo Presets */}
      <div className="w-full mt-8 text-left">
        <div className="flex items-center justify-between mb-3 px-1">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-pink-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-300">
              Oder direkt 1-Click testen:
            </span>
          </div>
          <span className="text-[11px] text-zinc-500">Kein Screenshot zur Hand?</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {PRESET_CHATS.map((preset) => (
            <button
              key={preset.id}
              disabled={isLoading}
              onClick={() => onPresetSelected(preset)}
              className="group p-3.5 rounded-2xl bg-[#13131A] hover:bg-[#1A1A24] border border-white/10 hover:border-pink-500/40 text-left transition-all duration-200 flex flex-col justify-between active:scale-[0.98]"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-white/5 text-zinc-400 border border-white/5">
                    {preset.platform}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      preset.mockResult.statusLabel === "Toxische Tendenz"
                        ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                        : preset.mockResult.statusLabel === "Akute Delusion"
                        ? "bg-orange-500/10 text-orange-400 border border-orange-500/20"
                        : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                    }`}
                  >
                    {preset.mockResult.statusLabel}
                  </span>
                </div>
                <h4 className="text-xs font-bold text-white group-hover:text-pink-300 leading-snug mb-1">
                  {preset.title}
                </h4>
                <p className="text-[11px] text-zinc-400 leading-snug">
                  {preset.tag}
                </p>
              </div>

              <div className="mt-3 pt-2 border-t border-white/5 flex items-center justify-between text-[11px] text-pink-400 group-hover:translate-x-0.5 transition-transform">
                <span className="font-semibold">Jetzt scannen</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* WhatsApp Chat Preview & Party Swap Modal */}
      <ChatPreviewModal
        isOpen={isPreviewModalOpen}
        onClose={() => setIsPreviewModalOpen(false)}
        onConfirm={(updatedPersona, updatedSnippet) => {
          setIsPreviewModalOpen(false);
          onPersonaChange(updatedPersona);
          if (updatedSnippet && parsedMetrics) {
            setParsedMetrics({
              ...parsedMetrics,
              previewSnippet: updatedSnippet,
            });
          }
        }}
        messages={previewMessages}
        persona={persona}
        onPersonaChange={onPersonaChange}
        isLoading={isLoading}
      />
    </div>
  );
};
