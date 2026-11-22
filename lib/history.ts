import { HistoryItem } from "@/types";

const HISTORY_KEY = "redflag_history_items";
const HISTORY_ENABLED_KEY = "redflag_history_enabled";

// Is History feature enabled by user? (Default: true)
export function isHistoryEnabled(): boolean {
  if (typeof window === "undefined") return true;
  const val = localStorage.getItem(HISTORY_ENABLED_KEY);
  return val === null ? true : val === "true";
}

// Toggle History enabled state
export function setHistoryEnabled(enabled: boolean): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(HISTORY_ENABLED_KEY, enabled ? "true" : "false");
}

// Get all history items (newest first)
export function getHistory(): HistoryItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (e) {
    console.error("Failed to load history", e);
    return [];
  }
}

// Add an item to history (if enabled)
export function saveHistoryItem(item: HistoryItem): void {
  if (typeof window === "undefined") return;
  if (!isHistoryEnabled()) return;

  try {
    const current = getHistory();
    // Keep maximum 30 items
    const updated = [item, ...current.filter((i) => i.id !== item.id)].slice(0, 30);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error("Failed to save history item", e);
  }
}

// Delete a single item
export function deleteHistoryItem(id: string): HistoryItem[] {
  if (typeof window === "undefined") return [];
  try {
    const current = getHistory();
    const updated = current.filter((i) => i.id !== id);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.error("Failed to delete history item", e);
    return [];
  }
}

// Clear all history
export function clearAllHistory(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(HISTORY_KEY);
}
