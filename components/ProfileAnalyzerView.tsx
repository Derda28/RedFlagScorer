"use client";

import React, { useRef, useState } from "react";
import {
  UploadCloud,
  Camera,
  UserCheck,
  ShieldCheck,
  Zap,
  Sparkles,
  ArrowRight,
  X,
  Plus,
  Flame,
  RotateCcw,
} from "lucide-react";
import { PRESET_PROFILES } from "@/lib/presets";
import { PresetProfile, ProfilePlatform } from "@/types";
import { compressScreenshot } from "@/lib/imageCompressor";

interface ProfileAnalyzerViewProps {
  onAnalyzeProfile: (
    images: { base64Data: string; mimeType: string }[],
    platform: ProfilePlatform
  ) => void;
  onPresetSelected: (preset: PresetProfile) => void;
  isLoading: boolean;
}

const PLATFORMS: { id: ProfilePlatform; label: string; icon: string }[] = [
  { id: "Auto", label: "Auto-Erkennung", icon: "✨" },
  { id: "Instagram", label: "Instagram", icon: "📸" },
  { id: "TikTok", label: "TikTok", icon: "🎵" },
  { id: "Snapchat", label: "Snapchat", icon: "👻" },
];

export const ProfileAnalyzerView: React.FC<ProfileAnalyzerViewProps> = ({
  onAnalyzeProfile,
  onPresetSelected,
  isLoading,
}) => {
  const [selectedPlatform, setSelectedPlatform] = useState<ProfilePlatform>("Auto");
  const [selectedImages, setSelectedImages] = useState<
    { base64Data: string; mimeType: string }[]
  >([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleFiles = async (files: FileList | null) => {
    if (!files) return;
    const remaining = 2 - selectedImages.length;
    if (remaining <= 0) {
      alert("Maximal 2 Profil-Screenshots (z. B. Bio & Feed/Fotos).");
      return;
    }

    const filesToProcess = Array.from(files).slice(0, remaining);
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

  const removeImage = (idx: number) => {
    setSelectedImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleReset = () => {
    setSelectedImages([]);
    setSelectedPlatform("Auto");
  };

  return (
    <div className="w-full max-w-xl mx-auto px-4 py-4 flex flex-col items-center text-center">
      {/* Badge */}
      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-zinc-300 text-xs font-semibold uppercase tracking-wider mb-4">
        <Sparkles className="w-3.5 h-3.5 text-purple-400" />
        <span>Profil- &amp; Account-Analyse</span>
        <span className="w-1.5 h-1.5 rounded-full bg-purple-400"></span>
        <span className="text-zinc-400">Instagram, TikTok, Snapchat &amp; Co.</span>
      </div>

      {/* Headline */}
      <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white mb-2 leading-[1.15]">
        Profil analysieren &amp; bewerten.
        <br />
        <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-amber-300 bg-clip-text text-transparent">
          Eindruck, Authentizität &amp; Warnsignale.
        </span>
      </h1>

      <p className="text-zinc-400 text-xs sm:text-sm max-w-md mb-6 leading-relaxed">
        Lade 1–2 Screenshots eines Profils hoch. Die KI analysiert Bio, Gesamteindruck, Authentizität und liefert passende Gesprächseinstiege.
      </p>

      {/* Platform Selector Pills */}
      <div className="w-full mb-5">
        <div className="flex items-center justify-between text-xs text-zinc-400 mb-2 px-1 text-left">
          <span className="font-semibold uppercase text-[10px] tracking-wider">
            Plattform auswählen:
          </span>
          <span className="text-[11px] text-zinc-500">Für präziseres Prompting</span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {PLATFORMS.map((p) => (
            <button
              key={p.id}
              onClick={() => setSelectedPlatform(p.id)}
              className={`py-1.5 px-3 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                selectedPlatform === p.id
                  ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-md shadow-purple-500/20 scale-[1.02] border border-white/20"
                  : "bg-[#14141C] text-zinc-400 hover:text-white border border-white/10"
              }`}
            >
              <span>{p.icon}</span>
              <span>{p.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Hidden inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      {/* Upload Box */}
      {selectedImages.length === 0 ? (
        <div
          onClick={() => fileInputRef.current?.click()}
          className="w-full relative overflow-hidden rounded-3xl border-2 border-dashed border-purple-500/30 hover:border-purple-500/60 bg-[#121218]/90 hover:bg-[#161422] backdrop-blur-xl p-8 sm:p-10 flex flex-col items-center justify-center cursor-pointer transition-all duration-300"
        >
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-b from-purple-900/40 to-zinc-900 border border-purple-500/30 flex items-center justify-center text-purple-400 mb-4 shadow-inner">
            <UserCheck className="w-8 h-8" />
          </div>
          <h3 className="text-base font-bold text-white mb-1">
            Profil-Screenshot hier ablegen (1–2 Bilder)
          </h3>
          <p className="text-xs text-zinc-400 max-w-xs mb-5">
            Z. B. Bio + Feed von Instagram, TikTok oder Snapchat
          </p>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }}
              className="py-2.5 px-4 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-lg shadow-purple-500/25 active:scale-95 cursor-pointer"
            >
              <UploadCloud className="w-4 h-4" />
              <span>Screenshot wählen</span>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                cameraInputRef.current?.click();
              }}
              className="py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-xs flex items-center gap-1.5 border border-white/10 active:scale-95 cursor-pointer"
            >
              <Camera className="w-4 h-4 text-purple-400" />
              <span>Kamera</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="w-full bg-[#121218] border border-white/10 rounded-3xl p-5">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-zinc-300">
              Profil-Screenshots ({selectedImages.length}/2)
            </span>
            <div className="flex items-center gap-3">
              {selectedImages.length < 2 && (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-1 text-xs text-purple-400 hover:underline font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Zweites Bild hinzufügen</span>
                </button>
              )}
              <button
                onClick={handleReset}
                className="flex items-center gap-1 text-xs text-zinc-400 hover:text-white transition-colors cursor-pointer"
                title="Alle Angaben und Bilder zurücksetzen"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Zurücksetzen</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-4">
            {selectedImages.map((img, idx) => (
              <div
                key={idx}
                className="relative aspect-[9/16] max-h-64 rounded-xl overflow-hidden border border-white/10 group"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img.base64Data}
                  alt={`Profil ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
                <button
                  onClick={() => removeImage(idx)}
                  className="absolute top-1 right-1 p-1 rounded-full bg-black/80 text-white hover:bg-rose-600 transition-colors cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>

          {/* Ready Badge */}
          <div className="flex items-center gap-2 p-3 rounded-2xl bg-purple-500/10 border border-purple-500/30 text-purple-300 text-xs font-bold mb-3 text-left">
            <span className="text-base">✅</span>
            <div>
              <span className="block font-bold">Profil-Screenshots bereit ({selectedImages.length}/2)</span>
              <span className="text-[10px] text-zinc-400 font-normal">Plattform oben prüfen und Auswertung starten:</span>
            </div>
          </div>

          <button
            onClick={() => onAnalyzeProfile(selectedImages, selectedPlatform)}
            disabled={isLoading}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500 text-white font-extrabold text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl shadow-purple-500/25 active:scale-95 transition-transform cursor-pointer"
          >
            <Zap className="w-4 h-4 fill-white" />
            <span>Jetzt Analyse starten ✅ ({selectedPlatform})</span>
          </button>
        </div>
      )}

      {/* Trust Badge */}
      <div className="mt-4 flex items-center gap-2 text-[11px] text-zinc-400 bg-white/5 border border-white/10 px-4 py-2 rounded-full">
        <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
        <span>
          <strong>100% anonym:</strong> Profil-Bilder werden nur für den Scan im RAM gehalten und danach gelöscht.
        </span>
      </div>

      {/* 1-Click Profile Presets */}
      <div className="w-full mt-8 text-left">
        <div className="flex items-center justify-between mb-3 px-1">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-300">
              Oder virale Profile testen:
            </span>
          </div>
          <span className="text-[11px] text-zinc-500">1-Klick Vorschau</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {PRESET_PROFILES.map((preset) => (
            <button
              key={preset.id}
              disabled={isLoading}
              onClick={() => onPresetSelected(preset)}
              className="group p-3.5 rounded-2xl bg-[#13131A] hover:bg-[#1A1A24] border border-white/10 hover:border-purple-500/40 text-left transition-all duration-200 flex flex-col justify-between active:scale-[0.98]"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-white/5 text-zinc-400 border border-white/5">
                    {preset.platform}
                  </span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-purple-500/10 text-purple-300 border border-purple-500/20">
                    {preset.mockResult.auraScore} Aura
                  </span>
                </div>
                <h4 className="text-xs font-bold text-white group-hover:text-purple-300 leading-snug mb-1">
                  {preset.title}
                </h4>
                <p className="text-[11px] text-zinc-400 leading-snug">
                  {preset.tag}
                </p>
              </div>

              <div className="mt-3 pt-2 border-t border-white/5 flex items-center justify-between text-[11px] text-purple-400 group-hover:translate-x-0.5 transition-transform">
                <span className="font-semibold">Roast ansehen</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
