import type { LayoutMode, SessionStatus } from "../types";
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
  onLayoutChange: (mode: LayoutMode) => void;
  onRequestHint: () => void;
  onSubmit: () => void;
}

export default function VerticalDashboard(props: SessionViewProps) {
  const { status, aiLevel, studentLevel, question, liveAnswer, hint, transcript, reviewReady, tips, modelAnswer } = props;

  return (
    <div className="w-[420px] overflow-hidden rounded-[10px] border border-border bg-bg">
      <div className="flex h-[50px] items-center justify-between border-b border-border bg-bg-slate px-3.5">
        <span className="text-sm font-medium text-text-primary">Practice session</span>
        <div className="flex items-center gap-2">
          <LayoutSelector mode={props.layoutMode} onChange={props.onLayoutChange} />
          <span className="text-base text-text-muted">{"\u2699"}</span>
        </div>
      </div>

      <div className="flex flex-col gap-3 p-3.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <StatusPill status={status} />
          <div className="flex items-center gap-1">
            <span className="text-xs text-text-locked">{"\uD83D\uDD0A"}</span>
            <LevelMeter level={aiLevel} bars={6} activeColor="#3b82f6" size="sm" />
          </div>
          <div className="flex items-center gap-1">
            <span className="text-xs text-green">{"\uD83C\uDF99"}</span>
            <LevelMeter level={studentLevel} bars={6} activeColor="#22c55e" size="sm" />
          </div>
        </div>

        <TranscriptCard lines={transcript} />
        <QACard question={question} liveAnswer={liveAnswer} hint={hint} onRequestHint={props.onRequestHint} onSubmit={props.onSubmit} />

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
  );
}
