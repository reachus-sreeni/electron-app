export type Speaker = "ai" | "student";
export type SessionStatus = "listening" | "asking" | "idle";
export type LayoutMode = "vertical" | "horizontal";

export interface Question {
  id: string;
  prompt: string;
}

export interface StartSessionResponse {
  session_id: string;
  questions: Question[];
}

export interface ReviewResponse {
  tips: string[];
  model_answer: string;
  score: number;
}

export interface HintResponse {
  hint_level: number;
  hint_text: string;
}

/** Listener shape every UI component subscribes to. Components only ever
 * see these callbacks \u2014 never the transport (fetch/WebSocket) underneath. */
export interface BackendEventHandlers {
  onStatusChanged?: (listening: boolean) => void;
  onVolume?: (label: Speaker, rms: number) => void;
  onTranscription?: (speaker: Speaker, text: string, partial: boolean) => void;
  onHintUsed?: (questionId: string, level: number, text: string) => void;
  onReviewReady?: (questionId: string, tips: string[], modelAnswer: string, score: number) => void;
}
