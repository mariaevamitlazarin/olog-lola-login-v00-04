export type LolaState =
  | "idle"
  | "connecting"
  | "listening"
  | "thinking"
  | "speaking"
  | "error";

export type LolaConnectionStatus =
  | "disconnected"
  | "connecting"
  | "connected"
  | "disconnecting"
  | "error";

export type LolaTranscriptRole = "system" | "user" | "lola";

export type LolaTranscriptItem = {
  id: string;
  role: LolaTranscriptRole;
  text: string;
  createdAt: string;
};

export type LolaRealtimeEvent = {
  type: string;
  [key: string]: unknown;
};