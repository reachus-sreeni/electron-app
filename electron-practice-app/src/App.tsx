import { useEffect, useRef, useState } from "react";
import { MockBackendClient, type IBackendClient } from "./backendClient";
import HorizontalToolbar from "./components/HorizontalToolbar";
import VerticalDashboard from "./components/VerticalDashboard";
import type { TranscriptLine } from "./components/TranscriptCard";
import type { LayoutMode, SessionStatus } from "./types";

/** Swap this one line for `new HttpBackendClient("http://127.0.0.1:8000")`
 * to point the app at a real backend. Nothing else in the component tree
 * changes \u2014 see ../BACKEND_CONTRACT.md. */
function createBackend(): IBackendClient {
  return new MockBackendClient();
}

export default function App() {
  const backendRef = useRef<IBackendClient>(createBackend());
  const [layoutMode, setLayoutMode] = useState<LayoutMode>("vertical");
  const [status, setStatus] = useState<SessionStatus>("idle");
  const [aiLevel, setAiLevel] = useState(0);
  const [studentLevel, setStudentLevel] = useState(0);
  const [question, setQuestion] = useState("Waiting for the next question\u2026");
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

  const handleRequestHint = () => {
    const nextLevel = Math.min(hintLevel + 1, 3);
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
    onLayoutChange: setLayoutMode,
    onRequestHint: handleRequestHint,
    onSubmit: handleSubmit,
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg p-6">
      {layoutMode === "vertical" ? <VerticalDashboard {...viewProps} /> : <HorizontalToolbar {...viewProps} />}
    </div>
  );
}
