interface QACardProps {
  question: string;
  liveAnswer: string;
  hint: { level: number; text: string } | null;
  onRequestHint: () => void;
  onSubmit: () => void;
}

export default function QACard({ question, liveAnswer, hint, onRequestHint, onSubmit }: QACardProps) {
  return (
    <div className="rounded-lg border border-border bg-card p-3">
      <p className="mb-3 text-[15px] font-medium leading-snug text-text-primary">{question}</p>

      <span className="mb-2 block text-[11px] tracking-wide text-text-muted">YOUR ANSWER (LIVE)</span>
      <p className="mb-3 font-mono text-xs leading-relaxed text-text-secondary">
        {liveAnswer}
        <span className="text-green">|</span>
      </p>

      <div className="flex gap-2">
        <button
          onClick={onSubmit}
          className="flex-1 rounded-md bg-indigo px-3 py-2 text-xs font-medium text-indigo-light hover:bg-[#5457e0]"
        >
          Submit for feedback
        </button>
        <button
          onClick={onRequestHint}
          className="rounded-md border border-border-soft px-3 py-2 text-xs text-text-muted hover:bg-white/5"
        >
          {"\uD83D\uDCA1"} Hint
        </button>
      </div>

      {hint && (
        <p className="mt-2 text-xs text-yellow">
          Hint {hint.level}/3: {hint.text}
        </p>
      )}
    </div>
  );
}
