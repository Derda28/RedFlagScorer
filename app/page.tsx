"use client";

import React, { useState, useEffect } from "react";
import { Navbar } from "@/components/Navbar";
import { ModeSelector } from "@/components/ModeSelector";
import { ChatAnalyzerView } from "@/components/ChatAnalyzerView";
import { ProfileAnalyzerView } from "@/components/ProfileAnalyzerView";
import { ScanLoader } from "@/components/ScanLoader";
import { ResultCard } from "@/components/ResultCard";
import { ProfileResultCard } from "@/components/ProfileResultCard";
import { SettingsModal } from "@/components/SettingsModal";
import { TutorialModal } from "@/components/TutorialModal";
import { HistoryModal } from "@/components/HistoryModal";
import { saveHistoryItem } from "@/lib/history";
import { calculateModelAccuracy } from "@/lib/accuracy";
import {
  AnalysisResult,
  ProfileAnalysisResult,
  PresetChat,
  PresetProfile,
  ProfilePlatform,
  UserPersona,
  HistoryItem,
} from "@/types";
import { AlertCircle, RotateCcw } from "lucide-react";

export default function Home() {
  // Main Mode: Chat vs Profile
  const [activeMode, setActiveMode] = useState<"chat" | "profile">("chat");

  // Modals
  const [isTutorialOpen, setIsTutorialOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isKeyModalOpen, setIsKeyModalOpen] = useState(false);

  // Persona State (Wer bist du / Hauptperson)
  const [persona, setPersona] = useState<UserPersona>({
    userName: "",
    userGender: undefined,
    relationshipType: undefined,
    partnerName: "",
    partnerGender: undefined,
  });

  // App State: idle -> scanning -> result -> error
  const [appState, setAppState] = useState<"idle" | "scanning" | "result" | "error">("idle");
  const [scanPreviewUrl, setScanPreviewUrl] = useState<string | null>(null);

  // Results
  const [chatResult, setChatResult] = useState<AnalysisResult | null>(null);
  const [profileResult, setProfileResult] = useState<ProfileAnalysisResult | null>(null);
  const [isMockResult, setIsMockResult] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Custom API Key
  const [customApiKey, setCustomApiKey] = useState("");

  useEffect(() => {
    const savedKey = localStorage.getItem("redflag_gemini_key");
    if (savedKey) setCustomApiKey(savedKey);

    const savedPersona = localStorage.getItem("redflag_persona");
    if (savedPersona) {
      try {
        setPersona(JSON.parse(savedPersona));
      } catch (e) {
        // ignore
      }
    }

    // Auto-open tutorial on very first visit
    const tutorialSeen = localStorage.getItem("redflag_tutorial_seen");
    if (!tutorialSeen) {
      setIsTutorialOpen(true);
      localStorage.setItem("redflag_tutorial_seen", "true");
    }
  }, []);

  const handlePersonaChange = (newPersona: UserPersona) => {
    setPersona(newPersona);
    try {
      localStorage.setItem("redflag_persona", JSON.stringify(newPersona));
    } catch (e) {
      // ignore
    }
  };

  const handleSaveKey = (key: string) => {
    setCustomApiKey(key);
    if (key) {
      localStorage.setItem("redflag_gemini_key", key);
    } else {
      localStorage.removeItem("redflag_gemini_key");
    }
  };

  const handleReset = () => {
    setAppState("idle");
    setScanPreviewUrl(null);
    setChatResult(null);
    setProfileResult(null);
    setErrorMessage(null);
  };

  // ==========================================
  // CHAT ANALYZER HANDLERS
  // ==========================================

  // Multi-Screenshots
  const handleAnalyzeChatImages = async (
    images: { base64Data: string; mimeType: string }[],
    activePersona?: UserPersona
  ) => {
    if (images.length === 0) return;
    setScanPreviewUrl(images[0].base64Data);
    setAppState("scanning");
    setErrorMessage(null);

    const personaToSend = activePersona || persona;

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(customApiKey ? { "x-gemini-key": customApiKey } : {}),
        },
        body: JSON.stringify({
          images,
          customApiKey: customApiKey || undefined,
          persona: personaToSend,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || "Fehler bei der Chatanalyse.");
      }

      const accuracy = calculateModelAccuracy(personaToSend);
      const enrichedResult: AnalysisResult = {
        ...data.data,
        modelAccuracy: data.data.modelAccuracy || accuracy.score,
      };

      setChatResult(enrichedResult);
      setIsMockResult(!!data.isMock);
      setAppState("result");

      // Save to History
      saveHistoryItem({
        id: "chat_" + Date.now(),
        timestamp: Date.now(),
        type: "chat",
        title: enrichedResult.statusLabel || "Chat Analyse",
        subtitle: `${enrichedResult.metrics?.effortUserPercent ?? 50}% / ${enrichedResult.metrics?.effortPartnerPercent ?? 50}% Balance • ${accuracy.score}% Treffsicherheit`,
        score: enrichedResult.redFlagScore,
        scoreLabel: "Red Flag Score",
        modelAccuracy: accuracy.score,
        chatResult: enrichedResult,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Analyse fehlgeschlagen.";
      setErrorMessage(msg);
      setAppState("error");
    }
  };

  // Text / WhatsApp Export
  const handleAnalyzeChatText = async (
    text: string,
    metricsContext?: string,
    activePersona?: UserPersona
  ) => {
    if (!text.trim()) return;
    setScanPreviewUrl(null);
    setAppState("scanning");
    setErrorMessage(null);

    const personaToSend = activePersona || persona;

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(customApiKey ? { "x-gemini-key": customApiKey } : {}),
        },
        body: JSON.stringify({
          chatText: text,
          metricsContext,
          customApiKey: customApiKey || undefined,
          persona: personaToSend,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || "Fehler bei der Textanalyse.");
      }

      const accuracy = calculateModelAccuracy(personaToSend);
      const enrichedResult: AnalysisResult = {
        ...data.data,
        modelAccuracy: data.data.modelAccuracy || accuracy.score,
      };

      setChatResult(enrichedResult);
      setIsMockResult(!!data.isMock);
      setAppState("result");

      // Save to History
      saveHistoryItem({
        id: "chat_" + Date.now(),
        timestamp: Date.now(),
        type: "chat",
        title: enrichedResult.statusLabel || "Chat Analyse",
        subtitle: `${enrichedResult.metrics?.effortUserPercent ?? 50}% / ${enrichedResult.metrics?.effortPartnerPercent ?? 50}% Balance • ${accuracy.score}% Treffsicherheit`,
        score: enrichedResult.redFlagScore,
        scoreLabel: "Red Flag Score",
        modelAccuracy: accuracy.score,
        chatResult: enrichedResult,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Analyse fehlgeschlagen.";
      setErrorMessage(msg);
      setAppState("error");
    }
  };

  // Chat Preset
  const handleChatPresetSelected = async (preset: PresetChat) => {
    setScanPreviewUrl(preset.previewImage);
    setAppState("scanning");
    setErrorMessage(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ presetId: preset.id }),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || "Fehler beim Laden.");
      }

      const enrichedResult: AnalysisResult = {
        ...data.data,
        modelAccuracy: data.data.modelAccuracy || 92,
      };

      setChatResult(enrichedResult);
      setIsMockResult(true);
      setAppState("result");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Fehler beim Laden.";
      setErrorMessage(msg);
      setAppState("error");
    }
  };

  // ==========================================
  // PROFILE ANALYZER HANDLERS
  // ==========================================

  const handleAnalyzeProfile = async (
    images: { base64Data: string; mimeType: string }[],
    platform: ProfilePlatform
  ) => {
    if (images.length === 0) return;
    setScanPreviewUrl(images[0].base64Data);
    setAppState("scanning");
    setErrorMessage(null);

    try {
      const response = await fetch("/api/analyze-profile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(customApiKey ? { "x-gemini-key": customApiKey } : {}),
        },
        body: JSON.stringify({
          images,
          platform,
          customApiKey: customApiKey || undefined,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || "Fehler bei der Profilanalyse.");
      }

      setProfileResult(data.data);
      setIsMockResult(!!data.isMock);
      setAppState("result");

      // Save to History
      saveHistoryItem({
        id: "profile_" + Date.now(),
        timestamp: Date.now(),
        type: "profile",
        title: `${data.data.platform} Profil • ${data.data.archetype || "Profil-Scan"}`,
        subtitle: `Aura: ${data.data.auraScore > 0 ? "+" : ""}${data.data.auraScore} • Cringe: ${data.data.cringeLevel}%`,
        score: data.data.auraScore,
        scoreLabel: "Aura Score",
        profileResult: data.data,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Profilanalyse fehlgeschlagen.";
      setErrorMessage(msg);
      setAppState("error");
    }
  };

  const handleProfilePresetSelected = async (preset: PresetProfile) => {
    setScanPreviewUrl(preset.previewImage);
    setAppState("scanning");
    setErrorMessage(null);

    try {
      const response = await fetch("/api/analyze-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ presetId: preset.id }),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || "Fehler beim Laden.");
      }

      setProfileResult(data.data);
      setIsMockResult(true);
      setAppState("result");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Fehler beim Laden.";
      setErrorMessage(msg);
      setAppState("error");
    }
  };

  return (
    <main className="min-h-screen flex flex-col justify-between selection:bg-pink-500 selection:text-white">
      {/* Top Navbar */}
      <Navbar
        onOpenKeyModal={() => setIsKeyModalOpen(true)}
        onOpenTutorial={() => setIsTutorialOpen(true)}
        onOpenHistory={() => setIsHistoryOpen(true)}
        hasCustomKey={!!customApiKey}
      />

      {/* Prominent Mode Selector Tabs (Visible in idle or can be toggled) */}
      {appState === "idle" && (
        <ModeSelector
          currentMode={activeMode}
          onChangeMode={(mode) => {
            setActiveMode(mode);
            handleReset();
          }}
        />
      )}

      {/* Main Flow Content */}
      <div className="flex-1 flex flex-col items-center justify-center">
        {/* IDLE STATE */}
        {appState === "idle" && (
          <>
            {activeMode === "chat" ? (
              <ChatAnalyzerView
                onAnalyzeImages={handleAnalyzeChatImages}
                onAnalyzeText={handleAnalyzeChatText}
                onPresetSelected={handleChatPresetSelected}
                isLoading={false}
                persona={persona}
                onPersonaChange={handlePersonaChange}
              />
            ) : (
              <ProfileAnalyzerView
                onAnalyzeProfile={handleAnalyzeProfile}
                onPresetSelected={handleProfilePresetSelected}
                isLoading={false}
              />
            )}
          </>
        )}

        {/* SCANNING STATE */}
        {appState === "scanning" && (
          <ScanLoader imagePreviewUrl={scanPreviewUrl} mode={activeMode} />
        )}

        {/* RESULT STATE */}
        {appState === "result" && (
          <>
            {activeMode === "chat" && chatResult && (
              <ResultCard
                result={chatResult}
                onReset={handleReset}
                isMock={isMockResult}
                persona={persona}
                customApiKey={customApiKey}
              />
            )}
            {activeMode === "profile" && profileResult && (
              <ProfileResultCard
                result={profileResult}
                onReset={handleReset}
                isMock={isMockResult}
              />
            )}
          </>
        )}

        {/* ERROR STATE */}
        {appState === "error" && (
          <div className="w-full max-w-md mx-auto px-4 py-16 text-center animate-fade-in">
            <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-rose-500/10">
              <AlertCircle className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold text-white mb-2">
              {errorMessage?.includes("GEMINI_API_KEY") ? "API-Key erforderlich" : "Analyse nicht möglich"}
            </h2>
            <p className="text-xs sm:text-sm text-zinc-300 mb-6 leading-relaxed bg-white/5 border border-white/10 p-3.5 rounded-xl">
              {errorMessage || "Bitte probiere es mit einem schärferen Screenshot oder einem anderen Chat."}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
              {errorMessage?.includes("GEMINI_API_KEY") && (
                <button
                  onClick={() => setIsKeyModalOpen(true)}
                  className="w-full sm:w-auto py-3 px-5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 transition-all"
                >
                  <span>API-Key jetzt eingeben</span>
                </button>
              )}

              <button
                onClick={handleReset}
                className="w-full sm:w-auto py-3 px-5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2 border border-white/10 transition-all"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Erneut versuchen</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="w-full border-t border-white/5 py-4 px-4 text-center text-xs text-zinc-600">
        <p className="max-w-md mx-auto">
          RedFlag Radar • All-in-One Chat &amp; Profile Analyzer • Keine Speicherung privater Daten
        </p>
      </footer>

      {/* Settings Modal (Sprachstil, Alter, API-Key) */}
      <SettingsModal
        isOpen={isKeyModalOpen}
        onClose={() => setIsKeyModalOpen(false)}
        onSaveKey={handleSaveKey}
        currentKey={customApiKey}
        persona={persona}
        onPersonaChange={handlePersonaChange}
      />

      {/* Interactive App & Privacy Tutorial Modal */}
      <TutorialModal
        isOpen={isTutorialOpen}
        onClose={() => setIsTutorialOpen(false)}
      />

      {/* History Modal (Verlauf ansehen, laden, löschen, deaktivieren) */}
      <HistoryModal
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        onSelectChatResult={(item) => {
          if (item.chatResult) {
            setActiveMode("chat");
            setChatResult(item.chatResult);
            setIsMockResult(false);
            setAppState("result");
          }
        }}
        onSelectProfileResult={(item) => {
          if (item.profileResult) {
            setActiveMode("profile");
            setProfileResult(item.profileResult);
            setIsMockResult(false);
            setAppState("result");
          }
        }}
      />
    </main>
  );
}
