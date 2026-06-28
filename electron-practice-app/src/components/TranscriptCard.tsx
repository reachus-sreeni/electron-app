import type { Speaker } from "../types";

export interface TranscriptLine {
  speaker: Speaker;
  text: string;
}

export default function TranscriptCard({ lines }: { lines: TranscriptLine[] }) {
  return (
    <div className="rounded-lg border border-border bg-card p-3">
      <span className="mb-2 block text-[11px] tracking-wide text-text-muted">SESSION TRANSCRIPT</span>
      <div className="flex flex-col gap-1.5">
        {lines.map((line, i) => (
          <p key={i} className="text-xs text-text-secondary">
            <span className={line.speaker === "ai" ? "text-purple" : "text-green"}>
              {line.speaker === "ai" ? "AI agent" : "You"}:
            </span>{" "}
            {line.text}
          </p>
        ))}
      </div>
    </div>
  );
}
