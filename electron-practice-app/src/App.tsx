import { useEffect, useRef, useState } from "react";
import { MockBackendClient, type IBackendClient } from "./backendClient";
import HorizontalToolbar from "./components/HorizontalToolbar";
import SessionSetupDialog from "./components/SessionSetupDialog";
import VerticalDashboard from "./components/VerticalDashboard";
import type { TranscriptLine } from "./components/TranscriptCard";
import type { LayoutMode, SessionConfig, SessionStatus, ThemeMode } from "./types";

const DEFAULT_CONFIG: SessionConfig = {
  resume: "",
  jobDescription: "",
  aiProvider: "OpenAI",
  aiModelId: "",
  aiApiKey: "",
  aiBaseUrl: "",
  difficulty: "Medium",
  interviewType: "Technical",
  focusAreas: [],
  maxHints: 3,
};

const WINDOW_SIZES: Record<LayoutMode, [number, number]> = {
  vertical:   [540, 780],
  horizontal: [820, 640],
};

function createBackend(): IBackendClient {
  return new MockBackendClient();
}

export default function App() {
  const backendRef = useRef<IBackendClient>(createBackend());

  const [theme, setTheme] = useState<ThemeMode>("dark");
  const [layoutMode, setLayoutMode] = useState<LayoutMode>("vertical");
  const [showSettings, setShowSettings] = useState(false);
  const [sessionConfig, setSessionConfig] = useState<SessionConfig>(DEFAULT_CONFIG);
  const [micActive, setMicActive] = useState(false);

  const [status, setStatus] = useState<SessionStatus>("idle");
  const [aiLevel, setAiLevel] = useState(0);
  const [studentLevel, setStudentLevel] = useState(0);
  const [question, setQuestion] = useState("Waiting for the next question…");
  const [questionId, setQuestionId] = useState("");
  const [sessionId, setSessionId] = useState("");
  const [liveAnswer, setLiveAnswer] = useState("");
  const [hint, setHint] = useState<{ level: number; text: string } | null>(null);
  const [hintLevel, setHintLevel] = useState(0);
  const [transcript, setTranscript] = useState<TranscriptLine[]>([]);
  const [reviewReady, setReviewReady] = useState(false);
  const [tips, setTips] = useState<string[]>([]);
  const [modelAnswer, setModelAnswer] = useState("");

  useEffect(() => {
    const backend = backendRef.current;
    backend.startSession("", []).then((res) => {
      setSessionId(res.session_id);
      setQuestionId(res.questions[0].id);
      setQuestion(res.questions[0].prompt);
    });
    backend.connectStream({
      onStatusChanged: (listening) => setStatus(listening ? "listening" : "idle"),
      onVolume: (label, rms) => (label === "ai" ? setAiLevel(rms) : setStudentLevel(rms)),
      onTranscription: (speaker, text, partial) => {
        if (partial) {
          setLiveAnswer(text);
        } else {
          setTranscript((prev) => [...prev, { speaker, text }]);
          if (speaker === "student") setLiveAnswer(text);
        }
      },
      onHintUsed: (_qId, level, text) => setHint({ level, text }),
      onReviewReady: (_qId, newTips, answer) => {
        setReviewReady(true);
        setTips(newTips);
        setModelAnswer(answer);
      },
    });
  }, []);

  const handleThemeToggle = () => {
    const next: ThemeMode = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.classList.toggle("light", next === "light");
  };

  const handleLayoutChange = (mode: LayoutMode) => {
    setLayoutMode(mode);
    const [w, h] = WINDOW_SIZES[mode];
    window.electronAPI?.resize(w, h);
  };

  const handleMicToggle = () => {
    setMicActive((v) => !v);
    backendRef.current.toggleRecord();
  };

  const handleRequestHint = () => {
    const maxHints = sessionConfig.maxHints;
    const nextLevel = Math.min(hintLevel + 1, maxHints);
    setHintLevel(nextLevel);
    backendRef.current.requestHint(sessionId, questionId, nextLevel).then((res) => {
      setHint({ level: res.hint_level, text: res.hint_text });
    });
  };

  const handleSubmit = () => {
    backendRef.current.submitAnswer(sessionId, questionId, liveAnswer).then((res) => {
      setReviewReady(true);
      setTips(res.tips);
      setModelAnswer(res.model_answer);
    });
  };

  const handleSaveConfig = (config: SessionConfig) => {
    setSessionConfig(config);
  };

  const viewProps = {
    status,
    aiLevel,
    studentLevel,
    question,
    liveAnswer,
    hint,
    transcript,
    reviewReady,
    tips,
    modelAnswer,
    layoutMode,
    theme,
    micActive,
    onLayoutChange: handleLayoutChange,
    onRequestHint: handleRequestHint,
    onSubmit: handleSubmit,
    onThemeToggle: handleThemeToggle,
    onMicToggle: handleMicToggle,
    onSettings: () => setShowSettings(true),
    onMinimize: () => window.electronAPI?.minimize(),
    onClose: () => window.electronAPI?.close(),
  };

  return (
    <>
      <div className="flex h-screen items-center justify-center bg-bg">
        {layoutMode === "vertical"
          ? <VerticalDashboard {...viewProps} />
          : <HorizontalToolbar {...viewProps} />
        }
      </div>

      <SessionSetupDialog
        open={showSettings}
        current={sessionConfig}
        onSave={handleSaveConfig}
        onClose={() => setShowSettings(false)}
      />
    </>
  );
}
