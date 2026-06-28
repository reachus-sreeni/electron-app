import type { ReactNode } from "react";

interface LockedCardProps {
  title: string;
  lockedText: string;
  unlocked: boolean;
  children?: ReactNode;
}

export default function LockedCard({ title, lockedText, unlocked, children }: LockedCardProps) {
  return (
    <div className="rounded-lg border border-border bg-card p-3">
      <div className="mb-1.5 flex items-center gap-1.5">
        {!unlocked && <span className="text-xs text-text-locked">{"\uD83D\uDD12"}</span>}
        <span className={`text-[11px] tracking-wide ${unlocked ? "text-text-muted" : "text-text-locked"}`}>
          {title.toUpperCase()}
        </span>
      </div>
      {unlocked ? children : <p className="text-xs text-text-locked">{lockedText}</p>}
    </div>
  );
}
