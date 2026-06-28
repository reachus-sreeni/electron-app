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

function IconButton({ children, active, onClick }: { children: React.ReactNode; active?: boolean; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`flex h-8 w-8 items-center justify-center rounded-lg border text-sm ${
        active ? "border-blue bg-[#2a3142] text-[#93c5fd]" : "border-border-soft bg-button text-text-muted hover:bg-[#2a3142]"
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
    <div className="w-[760px] overflow-hidden rounded-[10px] border border-border bg-bg">
      <div className="flex h-16 items-center gap-3 border-b border-border bg-bg-header px-3.5">
        <StatusPill status={status} />
        <Divider />
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-text-locked">{"\uD83D\uDD0A"}</span>
          <LevelMeter level={aiLevel} bars={10} activeColor="#3b82f6" />
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-green">{"\uD83C\uDF99"}</span>
          <LevelMeter level={studentLevel} bars={10} activeColor="#22c55e" />
        </div>
        <Divider />
        <div className="flex-1" />
        <LayoutSelector mode={props.layoutMode} onChange={props.onLayoutChange} />
        <IconButton>{"\uD83C\uDF99"}</IconButton>
        <IconButton active={expanded} onClick={() => setExpanded((v) => !v)}>
          {"\u25be"}
        </IconButton>
        <IconButton>{"\u2699"}</IconButton>
        <IconButton>{"\u2014"}</IconButton>
        <IconButton>{"\u2715"}</IconButton>
      </div>

      {expanded && (
        <div className="flex gap-3 p-3.5">
          <div className="flex flex-2 flex-col gap-3" style={{ flex: 2 }}>
            <TranscriptCard lines={transcript} />
            <QACard question={question} liveAnswer={liveAnswer} hint={hint} onRequestHint={props.onRequestHint} onSubmit={props.onSubmit} />
          </div>
          <div className="flex flex-col gap-3" style={{ flex: 1 }}>
            <LockedCard title="technical tips" lockedText="Appears after you submit your answer." unlocked={reviewReady}>
              <ul className="list-disc pl-4 text-xs leading-relaxed text-text-secondary">
                {tips.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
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
