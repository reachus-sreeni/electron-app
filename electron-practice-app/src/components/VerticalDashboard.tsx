import type { LayoutMode, SessionStatus, ThemeMode } from "../types";
import type { TranscriptLine } from "./TranscriptCard";
import LayoutSelector from "./LayoutSelector";
import LevelMeter from "./LevelMeter";
import LockedCard from "./LockedCard";
import QACard from "./QACard";
import StatusPill from "./StatusPill";
import TranscriptCard from "./TranscriptCard";

export interface SessionViewProps {
  status: SessionStatus;
  aiLevel: number;
  studentLevel: number;
  question: string;
  liveAnswer: string;
  hint: { level: number; text: string } | null;
  transcript: TranscriptLine[];
  reviewReady: boolean;
  tips: string[];
  modelAnswer: string;
  layoutMode: LayoutMode;
  theme: ThemeMode;
  micActive: boolean;
  onLayoutChange: (mode: LayoutMode) => void;
  onRequestHint: () => void;
  onSubmit: () => void;
  onThemeToggle: () => void;
  onMicToggle: () => void;
  onSettings: () => void;
  onMinimize: () => void;
  onClose: () => void;
}

function IconBtn({
  children,
  onClick,
  active,
  title,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  active?: boolean;
  title?: string;
}) {
  return (
    <button
      title={title}
      onClick={onClick}
      className={`no-drag flex h-7 w-7 items-center justify-center rounded-lg border text-sm transition-colors ${
        active
          ? "border-green bg-green/10 text-green"
          : "border-border-soft bg-button text-text-muted hover:bg-border-soft hover:text-text-primary"
      }`}
    >
      {children}
    </button>
  );
}

export default function VerticalDashboard(props: SessionViewProps) {
  const { status, aiLevel, studentLevel, question, liveAnswer, hint, transcript, reviewReady, tips, modelAnswer } = props;

  return (
    <div className="flex h-[740px] w-[500px] flex-col overflow-hidden rounded-[10px] border border-border bg-bg">

      {/* header — drag region */}
      <div className="drag-region flex h-[50px] shrink-0 items-center justify-between border-b border-border bg-bg-slate px-3.5">
        <span className="text-sm font-medium text-text-primary">Practice session</span>
        <div className="flex items-center gap-1.5">
          <LayoutSelector mode={props.layoutMode} onChange={props.onLayoutChange} />
          <IconBtn onClick={props.onMicToggle} active={props.micActive} title="Toggle mic">🎙</IconBtn>
          <IconBtn onClick={props.onThemeToggle} title="Toggle theme">
            {props.theme === "dark" ? "🌙" : "☀️"}
          </IconBtn>
          <IconBtn onClick={props.onSettings} title="Settings">⚙</IconBtn>
          <IconBtn onClick={props.onMinimize} title="Minimize">—</IconBtn>
          <IconBtn onClick={props.onClose} title="Close">✕</IconBtn>
        </div>
      </div>

      {/* scrollable body */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden px-3.5 py-3"
           style={{ scrollbarWidth: "thin", scrollbarColor: "var(--border-soft) transparent" }}>
        <div className="flex flex-col gap-3">

          {/* status row */}
          <div className="flex flex-wrap items-center gap-2.5">
            <StatusPill status={status} />
            <div className="flex items-center gap-1">
              <span className="text-xs text-text-locked">🔊</span>
              <LevelMeter level={aiLevel} bars={6} activeColor="var(--blue)" size="sm" />
            </div>
            <div className="flex items-center gap-1">
              <span className="text-xs text-green">🎙</span>
              <LevelMeter level={studentLevel} bars={6} activeColor="var(--green)" size="sm" />
            </div>
          </div>

          <TranscriptCard lines={transcript} />
          <QACard question={question} liveAnswer={liveAnswer} hint={hint} onRequestHint={props.onRequestHint} onSubmit={props.onSubmit} />

          <LockedCard title="technical tips" lockedText="Appears after you submit your answer." unlocked={reviewReady}>
            <ul className="list-disc pl-4 text-xs leading-relaxed text-text-secondary">
              {tips.map((tip, i) => <li key={i}>{tip}</li>)}
            </ul>
          </LockedCard>

          <LockedCard title="model answer" lockedText="Revealed after you submit your answer." unlocked={reviewReady}>
            <pre className="overflow-x-auto rounded-md bg-[#0d1117] p-2.5 font-mono text-[11.5px] text-[#93c5fd]">
              {modelAnswer}
            </pre>
          </LockedCard>
        </div>
      </div>
    </div>
  );
}
