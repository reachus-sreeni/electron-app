import { useState } from "react";
import type { SessionViewProps } from "./VerticalDashboard";
import LayoutSelector from "./LayoutSelector";
import LevelMeter from "./LevelMeter";
import LockedCard from "./LockedCard";
import QACard from "./QACard";
import StatusPill from "./StatusPill";
import TranscriptCard from "./TranscriptCard";

function Divider() {
  return <div className="h-7 w-px bg-border" />;
}

function IconBtn({
  children,
  active,
  onClick,
  title,
}: {
  children: React.ReactNode;
  active?: boolean;
  onClick?: () => void;
  title?: string;
}) {
  return (
    <button
      title={title}
      onClick={onClick}
      className={`no-drag flex h-8 w-8 items-center justify-center rounded-lg border text-sm transition-colors ${
        active
          ? "border-green bg-green/10 text-green"
          : "border-border-soft bg-button text-text-muted hover:bg-border-soft hover:text-text-primary"
      }`}
    >
      {children}
    </button>
  );
}

export default function HorizontalToolbar(props: SessionViewProps) {
  const [expanded, setExpanded] = useState(true);
  const { status, aiLevel, studentLevel, question, liveAnswer, hint, transcript, reviewReady, tips, modelAnswer } = props;

  return (
    <div className="flex w-[800px] flex-col overflow-hidden rounded-[10px] border border-border bg-bg">

      {/* header bar — drag region */}
      <div className="drag-region flex h-16 shrink-0 items-center gap-3 border-b border-border bg-bg-header px-3.5">
        <StatusPill status={status} />
        <Divider />
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-text-locked">🔊</span>
          <LevelMeter level={aiLevel} bars={10} activeColor="var(--blue)" />
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-green">🎙</span>
          <LevelMeter level={studentLevel} bars={10} activeColor="var(--green)" />
        </div>
        <Divider />
        <div className="flex-1" />
        <LayoutSelector mode={props.layoutMode} onChange={props.onLayoutChange} />
        <IconBtn onClick={props.onMicToggle} active={props.micActive} title="Toggle mic">🎙</IconBtn>
        <IconBtn active={expanded} onClick={() => setExpanded((v) => !v)} title="Expand/collapse">▾</IconBtn>
        <IconBtn onClick={props.onThemeToggle} title="Toggle theme">
          {props.theme === "dark" ? "🌙" : "☀️"}
        </IconBtn>
        <IconBtn onClick={props.onSettings} title="Settings">⚙</IconBtn>
        <IconBtn onClick={props.onMinimize} title="Minimize">—</IconBtn>
        <IconBtn onClick={props.onClose} title="Close">✕</IconBtn>
      </div>

      {expanded && (
        <div className="flex gap-3 p-3.5">
          <div className="flex flex-col gap-3" style={{ flex: 2 }}>
            <TranscriptCard lines={transcript} />
            <QACard question={question} liveAnswer={liveAnswer} hint={hint} onRequestHint={props.onRequestHint} onSubmit={props.onSubmit} />
          </div>
          <div className="flex flex-col gap-3" style={{ flex: 1 }}>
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
      )}
    </div>
  );
}
