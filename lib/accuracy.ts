import { UserPersona } from "@/types";

export interface AccuracyFactor {
  id: string;
  label: string;
  weight: number;
  completed: boolean;
  hint: string;
  valueDescription?: string;
}

export interface ModelAccuracyStats {
  score: number; // 40 - 99 (%)
  baseScore: number;
  bonusScore: number;
  answeredCount: number;
  totalFactors: number;
  level: "Basis" | "Solide" | "Hohe Präzision" | "Maximale Treffsicherheit 🎯";
  levelColor: string;
  badgeBg: string;
  factors: AccuracyFactor[];
  nextBestFactor?: AccuracyFactor;
  summaryText: string;
}

/**
 * Berechnet die Richtigkeit und Treffsicherheit des KI-Modells
 * basierend auf den Antworten und Kontextangaben des Benutzers.
 * Je mehr Fragen beantwortet werden, desto höher ist die Genauigkeit.
 */
export function calculateModelAccuracy(persona?: UserPersona): ModelAccuracyStats {
  const baseScore = 40; // 40% Grundgenauigkeit durch reine Chat-Textanalyse

  const factors: AccuracyFactor[] = [
    {
      id: "relationshipType",
      label: "Beziehungsstatus",
      weight: 14,
      completed: Boolean(persona?.relationshipType),
      hint: "+14% Richtigkeit: Wichtigster Kontext (Dating, Beziehung, Ex, Familie)",
      valueDescription: persona?.relationshipType ? `Gewählt: ${persona.relationshipType}` : undefined,
    },
    {
      id: "userGender",
      label: "Dein Geschlecht",
      weight: 8,
      completed: Boolean(persona?.userGender),
      hint: "+8% Richtigkeit: Verhindert Rollen- & Pronomen-Verwechslung",
      valueDescription: persona?.userGender ? `Gewählt: ${persona.userGender}` : undefined,
    },
    {
      id: "userName",
      label: "Dein Name / Spitzname",
      weight: 7,
      completed: Boolean(persona?.userName && persona.userName.trim().length > 0),
      hint: "+7% Richtigkeit: Eindeutige Zuordnung im Chat-Verlauf",
      valueDescription: persona?.userName?.trim() ? `"${persona.userName.trim()}"` : undefined,
    },
    {
      id: "userAge",
      label: "Dein Alter",
      weight: 9,
      completed: Boolean(persona?.userAge && persona.userAge > 0),
      hint: "+9% Richtigkeit: Kalibriert Reifegrad, Red Flags & Tonalität",
      valueDescription: persona?.userAge ? `${persona.userAge} Jahre` : undefined,
    },
    {
      id: "partnerGender",
      label: "Geschlecht des Partners",
      weight: 7,
      completed: Boolean(persona?.partnerGender),
      hint: "+7% Richtigkeit: Schärft Dynamik & Archetypen-Analyse",
      valueDescription: persona?.partnerGender ? `Gewählt: ${persona.partnerGender}` : undefined,
    },
    {
      id: "partnerName",
      label: "Name des Partners",
      weight: 7,
      completed: Boolean(persona?.partnerName && persona.partnerName.trim().length > 0),
      hint: "+7% Richtigkeit: Erkennt den Chatpartner namentlich",
      valueDescription: persona?.partnerName?.trim() ? `"${persona.partnerName.trim()}"` : undefined,
    },
    {
      id: "userZodiac",
      label: "Dein Sternzeichen",
      weight: 4,
      completed: Boolean(persona?.userZodiac && persona.userZodiac !== "Unbekannt"),
      hint: "+4% Richtigkeit: Schärft den kosmischen Astro-Check",
      valueDescription: persona?.userZodiac && persona.userZodiac !== "Unbekannt" ? persona.userZodiac : undefined,
    },
    {
      id: "partnerZodiac",
      label: "Partner-Sternzeichen",
      weight: 4,
      completed: Boolean(persona?.partnerZodiac && persona.partnerZodiac !== "Unbekannt"),
      hint: "+4% Richtigkeit: Schärft kosmische Elementen-Harmonie",
      valueDescription: persona?.partnerZodiac && persona.partnerZodiac !== "Unbekannt" ? persona.partnerZodiac : undefined,
    },
  ];

  const completedFactors = factors.filter((f) => f.completed);
  const bonusScore = completedFactors.reduce((sum, f) => sum + f.weight, 0);
  const totalScore = Math.min(99, Math.max(baseScore, baseScore + bonusScore));

  const missingFactors = factors.filter((f) => !f.completed);
  const sortedMissing = [...missingFactors].sort((a, b) => b.weight - a.weight);
  const nextBestFactor = sortedMissing[0];

  let level: ModelAccuracyStats["level"] = "Basis";
  let levelColor = "text-rose-400";
  let badgeBg = "bg-rose-500/15 border-rose-500/30 text-rose-300";

  if (totalScore >= 90) {
    level = "Maximale Treffsicherheit 🎯";
    levelColor = "text-emerald-400";
    badgeBg = "bg-emerald-500/15 border-emerald-500/30 text-emerald-300";
  } else if (totalScore >= 75) {
    level = "Hohe Präzision";
    levelColor = "text-cyan-400";
    badgeBg = "bg-cyan-500/15 border-cyan-500/30 text-cyan-300";
  } else if (totalScore >= 55) {
    level = "Solide";
    levelColor = "text-amber-400";
    badgeBg = "bg-amber-500/15 border-amber-500/30 text-amber-300";
  }

  let summaryText = "";
  if (completedFactors.length === factors.length) {
    summaryText = "Alle 8 Kontextfragen beantwortet – Maximale Modell-Richtigkeit erreicht (99%)!";
  } else if (nextBestFactor) {
    summaryText = `${completedFactors.length} von ${factors.length} Fragen beantwortet. Tipp: ${nextBestFactor.label} angeben (+${nextBestFactor.weight}% Richtigkeit)!`;
  } else {
    summaryText = `${completedFactors.length} von ${factors.length} Fragen beantwortet.`;
  }

  return {
    score: totalScore,
    baseScore,
    bonusScore,
    answeredCount: completedFactors.length,
    totalFactors: factors.length,
    level,
    levelColor,
    badgeBg,
    factors,
    nextBestFactor,
    summaryText,
  };
}
