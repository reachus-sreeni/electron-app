import type {
  BackendEventHandlers,
  HintResponse,
  ReviewResponse,
  StartSessionResponse,
} from "./types";

/** Every component talks to this interface, never to `fetch`/`WebSocket`
 * directly. Swap `HttpBackendClient` for `MockBackendClient` (or a different
 * backend's implementation) by changing one line in App.tsx \u2014 see
 * ../BACKEND_CONTRACT.md for the contract this implements. */
export interface IBackendClient {
  connectStream(handlers: BackendEventHandlers): void;
  startSession(jobDescription: string, techStack: string[], resumeText?: string, questionCount?: number): Promise<StartSessionResponse>;
  requestHint(sessionId: string, questionId: string, hintLevel: number): Promise<HintResponse>;
  submitAnswer(sessionId: string, questionId: string, transcript: string): Promise<ReviewResponse>;
  getHistory(): Promise<{ sessions: { date: string; topics_to_review: string[] }[] }>;
  toggleRecord(): Promise<{ listening: boolean }>;
}

export class HttpBackendClient implements IBackendClient {
  private baseUrl: string;
  private socket?: WebSocket;

  constructor(baseUrl = "http://127.0.0.1:8000") {
    this.baseUrl = baseUrl.replace(/\/$/, "");
  }

  connectStream(handlers: BackendEventHandlers): void {
    const wsUrl = this.baseUrl.replace("http", "ws") + "/api/stream";
    this.socket = new WebSocket(wsUrl);
    this.socket.onmessage = (event) => {
      let payload: any;
      try {
        payload = JSON.parse(event.data);
      } catch {
        return;
      }
      switch (payload.event) {
        case "status":
          handlers.onStatusChanged?.(payload.listening);
          break;
        case "volume":
          handlers.onVolume?.(payload.label, payload.rms);
          break;
        case "transcription":
          handlers.onTranscription?.(payload.speaker, payload.text, payload.partial);
          break;
        case "hint_used":
          handlers.onHintUsed?.(payload.question_id, payload.hint_level, payload.hint_text);
          break;
        case "review_ready":
          handlers.onReviewReady?.(payload.question_id, payload.tips, payload.model_answer, payload.score);
          break;
      }
    };
  }

  private async post<T>(path: string, body: unknown): Promise<T> {
    const res = await fetch(`${this.baseUrl}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`${path} failed: ${res.status}`);
    return res.json();
  }

  startSession(jobDescription: string, techStack: string[], resumeText = "", questionCount = 5) {
    return this.post<StartSessionResponse>("/api/session/start", {
      job_description: jobDescription,
      tech_stack: techStack,
      resume_text: resumeText,
      question_count: questionCount,
    });
  }

  requestHint(sessionId: string, questionId: string, hintLevel: number) {
    return this.post<HintResponse>("/api/hint", {
      session_id: sessionId,
      question_id: questionId,
      hint_level: hintLevel,
    });
  }

  submitAnswer(sessionId: string, questionId: string, transcript: string) {
    return this.post<ReviewResponse>("/api/review", {
      session_id: sessionId,
      question_id: questionId,
      answer_transcript: transcript,
    });
  }

  async getHistory() {
    const res = await fetch(`${this.baseUrl}/api/history`);
    return res.json();
  }

  toggleRecord() {
    return this.post<{ listening: boolean }>("/api/record/toggle", {});
  }
}

/** Canned data + simulated timers so the UI runs and demos every state with
 * no backend running at all. */
export class MockBackendClient implements IBackendClient {
  private static readonly HINTS = [
    "Think about what happens when two workers pick up the same row.",
    "Look at row-level locking strategies in your database.",
    "Skeleton: SELECT ... FOR UPDATE SKIP LOCKED, then process inside the lock.",
  ];
  private static readonly TIPS = [
    "Good catch naming the failure mode \u2014 mention row-level locking vs table locks explicitly.",
    "Add a sentence on how you verified the fix, e.g. with a threading stress test.",
  ];
  private static readonly MODEL_ANSWER =
    "SELECT * FROM jobs\nWHERE status = 'pending'\nFOR UPDATE SKIP LOCKED\nLIMIT 1;";
  private static readonly QUESTION = "Write a thread-safe singleton in Python";
  private static readonly PARTIAL_ANSWER = [
    "So I'd use",
    "So I'd use a class-level",
    "So I'd use a class-level lock,",
    "So I'd use a class-level lock, check if the instance",
    "So I'd use a class-level lock, check if the instance already exists before creating one",
  ];

  private questionId = "q1";
  private sessionId = "mock-session-1";
  private tickCount = 0;
  private intervalId?: ReturnType<typeof setInterval>;

  connectStream(handlers: BackendEventHandlers): void {
    this.intervalId = setInterval(() => this.tick(handlers), 700);
  }

  disconnect(): void {
    if (this.intervalId) clearInterval(this.intervalId);
  }

  private tick(handlers: BackendEventHandlers): void {
    const step = this.tickCount % 14;
    if (step === 0) {
      handlers.onStatusChanged?.(true);
      handlers.onTranscription?.("ai", MockBackendClient.QUESTION, false);
      handlers.onVolume?.("ai", 0);
    } else if (step >= 1 && step <= 4) {
      const level = Math.min(1, 0.4 + step * 0.15) + (Math.random() * 0.1 - 0.05);
      handlers.onVolume?.("ai", level);
    } else if (step === 5) {
      handlers.onVolume?.("ai", 0);
    } else if (step >= 6 && step <= 10) {
      const partial = MockBackendClient.PARTIAL_ANSWER[Math.min(step - 6, MockBackendClient.PARTIAL_ANSWER.length - 1)];
      handlers.onTranscription?.("student", partial, true);
      handlers.onVolume?.("student", 0.4 + Math.random() * 0.5);
    } else if (step === 11) {
      handlers.onVolume?.("student", 0);
      handlers.onTranscription?.("student", MockBackendClient.PARTIAL_ANSWER.at(-1)!, false);
    } else if (step === 12) {
      handlers.onReviewReady?.(this.questionId, MockBackendClient.TIPS, MockBackendClient.MODEL_ANSWER, 0.82);
    }
    this.tickCount += 1;
  }

  async startSession(): Promise<StartSessionResponse> {
    return {
      session_id: this.sessionId,
      questions: [{ id: this.questionId, prompt: MockBackendClient.QUESTION }],
    };
  }

  async requestHint(_sessionId: string, _questionId: string, hintLevel: number): Promise<HintResponse> {
    const level = Math.max(1, Math.min(hintLevel, MockBackendClient.HINTS.length));
    return { hint_level: level, hint_text: MockBackendClient.HINTS[level - 1] };
  }

  async submitAnswer(): Promise<ReviewResponse> {
    return { tips: MockBackendClient.TIPS, model_answer: MockBackendClient.MODEL_ANSWER, score: 0.82 };
  }

  async getHistory() {
    return { sessions: [{ date: "2026-06-20", topics_to_review: ["concurrency", "locking"] }] };
  }

  async toggleRecord() {
    return { listening: true };
  }
}
