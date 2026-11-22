"use client";

import React, { useRef, useState } from "react";
import {
  UploadCloud,
  Camera,
  ShieldCheck,
  Zap,
  Flame,
  MessageSquare,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { PRESET_CHATS } from "@/lib/presets";
import { PresetChat } from "@/types";

interface HeroUploadProps {
  onImageSelected: (base64: string, mimeType: string) => void;
  onPresetSelected: (preset: PresetChat) => void;
  isLoading: boolean;
}

export const HeroUpload: React.FC<HeroUploadProps> = ({
  onImageSelected,
  onPresetSelected,
  isLoading,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const processFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      alert("Bitte lade ein Bild hoch (PNG, JPG, WEBP).");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      if (base64) {
        onImageSelected(base64, file.type);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  return (
    <div className="w-full max-w-xl mx-auto px-4 py-8 flex flex-col items-center text-center">
      {/* Gen-Z Viral Pill Badge */}
      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-pink-500/10 border border-pink-500/20 text-pink-400 text-xs font-semibold uppercase tracking-wider mb-6 animate-pulse-glow">
        <Flame className="w-3.5 h-3.5 fill-pink-500" />
        <span>Viral TikTok AI Trend</span>
        <span className="w-1.5 h-1.5 rounded-full bg-pink-500"></span>
        <span className="text-zinc-300">Über 120.000 Analysen</span>
      </div>

      {/* Main Punchy Hook */}
      <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white mb-4 leading-[1.15]">
        Drop deinen Chat.
        <br />
        <span className="bg-gradient-to-r from-pink-500 via-rose-500 to-amber-300 bg-clip-text text-transparent">
          Finde heraus, ob du verarscht wirst.
        </span>
      </h1>

      {/* Subtitle */}
      <p className="text-zinc-400 text-sm sm:text-base max-w-md mb-8 leading-relaxed">
        Unsere gnadenlose KI berechnet dein <strong className="text-white">Delusion-Level</strong>, entlarvt Dry-Texting & Ghosting-Signale und erstellt deine fertige 9:16 Story-Card.
      </p>

      {/* Upload Drop Zone Card */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`w-full relative overflow-hidden rounded-3xl border-2 transition-all duration-300 p-8 sm:p-10 flex flex-col items-center justify-center cursor-pointer ${
          isDragging
            ? "border-pink-500 bg-pink-500/10 scale-[1.01] shadow-2xl shadow-pink-500/25"
            : "border-white/10 hover:border-pink-500/40 bg-[#121218]/90 hover:bg-[#161620] backdrop-blur-xl shadow-xl"
        }`}
        onClick={() => fileInputRef.current?.click()}
      >
        {/* Subtle grid background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.[0]) processFile(e.target.files[0]);
          }}
        />

        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.[0]) processFile(e.target.files[0]);
          }}
        />

        {/* Upload Icon with Glowing Aura */}
        <div className="relative mb-5">
          <div className="absolute -inset-2 bg-gradient-to-r from-pink-500 to-rose-600 rounded-2xl blur-lg opacity-40 group-hover:opacity-75 transition-opacity animate-pulse" />
          <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-b from-zinc-800 to-zinc-900 border border-white/15 flex items-center justify-center text-pink-400 shadow-inner">
            <UploadCloud className="w-8 h-8" />
          </div>
        </div>

        {/* Call to Action Text */}
        <h3 className="text-lg font-bold text-white mb-1.5 flex items-center gap-1.5">
          Chat-Screenshot hier ablegen
        </h3>
        <p className="text-xs text-zinc-400 max-w-xs mb-5">
          WhatsApp, Instagram DM, iMessage, Snapchat &amp; Co.
        </p>

        {/* Thumb-Optimized Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 w-full max-w-xs">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              fileInputRef.current?.click();
            }}
            className="flex-1 py-3 px-4 rounded-xl bg-pink-500 hover:bg-pink-600 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-pink-500/30 transition-transform active:scale-95"
          >
            <UploadCloud className="w-4 h-4" />
            <span>Datei wählen</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              cameraInputRef.current?.click();
            }}
            className="py-3 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-xs flex items-center justify-center gap-1.5 border border-white/10 transition-transform active:scale-95"
          >
            <Camera className="w-4 h-4 text-pink-400" />
            <span className="hidden sm:inline">Kamera</span>
          </button>
        </div>
      </div>

      {/* Trust & Privacy Badge */}
      <div className="mt-4 flex items-center gap-2 text-xs text-zinc-400 bg-white/5 border border-white/10 px-4 py-2 rounded-full">
        <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
        <span>
          <strong>100% vertraulich:</strong> Screenshots werden im flüchtigen RAM ausgewertet und niemals gespeichert.
        </span>
      </div>

      {/* Quick Try Out Demo Presets */}
      <div className="w-full mt-10 text-left">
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
    </div>
  );
};
