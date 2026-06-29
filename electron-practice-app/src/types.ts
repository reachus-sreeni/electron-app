export type Speaker = "ai" | "student";
export type SessionStatus = "listening" | "asking" | "idle";
export type LayoutMode = "vertical" | "horizontal";
export type ThemeMode = "dark" | "light";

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

export interface SessionConfig {
  resume: string;
  jobDescription: string;
  aiProvider: string;
  aiModelId: string;
  aiApiKey: string;
  aiBaseUrl: string;
  difficulty: string;
  interviewType: string;
  focusAreas: string[];
  maxHints: number;
}

/** Listener shape every UI component subscribes to. */
export interface BackendEventHandlers {
  onStatusChanged?: (listening: boolean) => void;
  onVolume?: (label: Speaker, rms: number) => void;
  onTranscription?: (speaker: Speaker, text: string, partial: boolean) => void;
  onHintUsed?: (questionId: string, level: number, text: string) => void;
  onReviewReady?: (questionId: string, tips: string[], modelAnswer: string, score: number) => void;
}

/** Electron IPC bridge exposed via contextBridge in preload.ts */
declare global {
  interface Window {
    electronAPI?: {
      minimize: () => void;
      close: () => void;
      resize: (width: number, height: number) => void;
    };
  }
}
