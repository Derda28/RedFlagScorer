import JSZip from "jszip";
import { WhatsAppMetrics } from "@/types";

export async function extractTextFromWhatsAppFile(file: File): Promise<string> {
  if (file.name.endsWith(".zip") || file.type.includes("zip")) {
    const zip = new JSZip();
    const contents = await zip.loadAsync(file);

    // Look for any .txt file (case-insensitive)
    let chatTxtFile = contents.file("_chat.txt") || contents.file("_CHAT.TXT");

    if (!chatTxtFile) {
      const txtKey = Object.keys(contents.files).find((k) =>
        k.toLowerCase().endsWith(".txt")
      );
      if (txtKey) {
        chatTxtFile = contents.file(txtKey);
      }
    }

    if (!chatTxtFile) {
      throw new Error(
        "Keine Chat-Textdatei (.txt) im ZIP-Archiv gefunden. Bitte exportiere den Chat 'Ohne Medien'."
      );
    }

    const raw = await chatTxtFile.async("string");
    return cleanUnicode(raw);
  } else {
    const raw = await file.text();
    return cleanUnicode(raw);
  }
}

// Clean invisible unicode control marks that WhatsApp iOS/Android injects
function cleanUnicode(str: string): string {
  return str
    .replace(/\uFEFF/g, "") // Byte Order Mark
    .replace(/\u200E/g, "") // Left-to-Right Mark (crucial for iOS WhatsApp exports)
    .replace(/\u200F/g, "") // Right-to-Left Mark
    .replace(/\u202F/g, " ") // Narrow No-Break Space
    .replace(/\u00A0/g, " "); // Non-breaking Space
}

interface ParsedMessage {
  dateStr: string;
  sender: string;
  text: string;
  hour: number;
}

export function parseWhatsAppChat(rawInput: string): WhatsAppMetrics {
  const cleanedText = cleanUnicode(rawInput);
  const lines = cleanedText.split(/\r?\n/);
  const messages: ParsedMessage[] = [];

  // Robust WhatsApp regex patterns (German, International, iOS, Android)
  const regexList = [
    // [12.03.24, 14:32:10] Name: Text  (iOS German/Euro)
    /^\[(\d{1,2}[./-]\d{1,2}[./-]\d{2,4}),?\s+(\d{1,2}:\d{2}(?::\d{2})?(?:\s*[AaPp][Mm])?)\]\s*(?:-\s*)?([^:]+?):\s*(.*)$/,
    // 12.03.24, 14:32 - Name: Text     (Android German/Euro)
    /^(\d{1,2}[./-]\d{1,2}[./-]\d{2,4}),?\s+(\d{1,2}:\d{2}(?::\d{2})?(?:\s*[AaPp][Mm])?)\s*-\s*([^:]+?):\s*(.*)$/,
    // [12/3/24, 2:32:10 PM] Name: Text (iOS US)
    /^\[(\d{1,2}\/\d{1,2}\/\d{2,4}),?\s+(\d{1,2}:\d{2}(?::\d{2})?\s*[AaPp][Mm])\]\s*(?:-\s*)?([^:]+?):\s*(.*)$/,
    // 12/3/24, 2:32 PM - Name: Text    (Android US)
    /^(\d{1,2}\/\d{1,2}\/\d{2,4}),?\s+(\d{1,2}:\d{2}(?::\d{2})?\s*[AaPp][Mm])\s*-\s*([^:]+?):\s*(.*)$/,
  ];

  let currentMsg: ParsedMessage | null = null;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    let matched = false;
    for (const regex of regexList) {
      const match = trimmed.match(regex);
      if (match) {
        const [, dateStr, timeStr, senderRaw, text] = match;
        const sender = senderRaw.trim();

        // Filter out WhatsApp system notifications
        if (
          sender.includes("Nachrichten") ||
          sender.includes("Sicherheitscode") ||
          sender.includes("Ende-zu-Ende") ||
          sender.includes("Sicherheitsnummer") ||
          sender.includes("Gruppenbeschreibung") ||
          sender.includes("hinzugefügt") ||
          sender.includes("entfernt") ||
          sender.includes("verlassen")
        ) {
          matched = true;
          break;
        }

        // Filter out media placeholders
        const isMedia =
          text.includes("<Medien ausgeschlossen>") ||
          text.includes("<Media omitted>") ||
          text.includes("Bild weggelassen") ||
          text.includes("Audio weggelassen") ||
          text.includes("Sticker weggelassen") ||
          text.includes("GIF weggelassen") ||
          text.includes("Standort:") ||
          text.includes("Kontaktkarte weggelassen");

        if (isMedia) {
          matched = true;
          break;
        }

        // Parse hour
        let hour = 12;
        const timeClean = timeStr.toLowerCase();
        const hourPart = parseInt(timeStr.split(":")[0], 10);
        if (timeClean.includes("pm") && hourPart < 12) {
          hour = hourPart + 12;
        } else if (timeClean.includes("am") && hourPart === 12) {
          hour = 0;
        } else {
          hour = hourPart;
        }

        currentMsg = {
          dateStr,
          sender,
          text: text.trim(),
          hour: isNaN(hour) ? 12 : hour,
        };
        messages.push(currentMsg);
        matched = true;
        break;
      }
    }

    // Multiline message continuation
    if (!matched && currentMsg) {
      currentMsg.text += " " + trimmed;
    }
  }

  // If no timestamp regex matched, fall back to line by line
  if (messages.length === 0) {
    const fallbackLines = lines.filter((l) => l.trim().length > 0).slice(-40);
    return {
      totalMessages: fallbackLines.length,
      participants: [{ name: "Chat", messageCount: fallbackLines.length, wordCount: rawInput.split(/\s+/).length, percentage: 100 }],
      nightMessagesCount: 0,
      ratioString: "50% / 50%",
      dateRange: "Aktueller Verlauf",
      previewSnippet: fallbackLines.join("\n"),
    };
  }

  // Participant stats
  const participantMap: Record<string, { messageCount: number; wordCount: number }> = {};
  let nightCount = 0;

  for (const msg of messages) {
    if (!participantMap[msg.sender]) {
      participantMap[msg.sender] = { messageCount: 0, wordCount: 0 };
    }
    participantMap[msg.sender].messageCount += 1;
    participantMap[msg.sender].wordCount += msg.text.split(/\s+/).filter(Boolean).length;

    if (msg.hour >= 23 || msg.hour < 5) {
      nightCount++;
    }
  }

  const total = messages.length;
  const participants = Object.entries(participantMap)
    .map(([name, data]) => ({
      name,
      messageCount: data.messageCount,
      wordCount: data.wordCount,
      percentage: Math.round((data.messageCount / total) * 100),
    }))
    .sort((a, b) => b.messageCount - a.messageCount);

  let ratioString = `${participants[0]?.percentage || 50}% / ${participants[1]?.percentage || 50}%`;
  if (participants.length >= 2) {
    ratioString = `${participants[0].percentage}% ${participants[0].name} vs. ${participants[1].percentage}% ${participants[1].name}`;
  }

  const dateRange = `${messages[0]?.dateStr || ""} bis ${messages[messages.length - 1]?.dateStr || ""}`;

  const sampleMessages = messages.slice(-35);

  // TOKEN-OPTIMIZED CURATED SAMPLE:
  // Instead of sending 10,000 raw lines, select the last 30-35 most informative messages
  const curatedSnippet = sampleMessages
    .map((m) => `${m.sender}: ${m.text}`)
    .join("\n");

  // Determine likely primary user (second participant or user name match)
  const primarySenderName = participants[0]?.name;

  const chatPreviewList = sampleMessages.map((m, idx) => ({
    id: `msg_${idx}`,
    senderName: m.sender,
    text: m.text,
    time: m.dateStr,
    isUser: m.sender === primarySenderName, // initial default: sender 1 is user, can be toggled!
  }));

  return {
    totalMessages: total,
    participants,
    nightMessagesCount: nightCount,
    ratioString,
    dateRange,
    previewSnippet: curatedSnippet,
    parsedMessages: chatPreviewList,
  };
}
