import type { SessionStatus } from "../types";

const STATES: Record<SessionStatus, { dot: string; text: string; label: string }> = {
  listening: { dot: "#22c55e", text: "#86efac", label: "LISTENING" },
  asking: { dot: "#a78bfa", text: "#c4b5fd", label: "ASKING" },
  idle: { dot: "#4b5563", text: "#9ca3af", label: "IDLE" },
};

export default function StatusPill({ status }: { status: SessionStatus }) {
  const { dot, text, label } = STATES[status];
  return (
    <div className="flex items-center gap-1.5 rounded-lg bg-green-bg px-2.5 py-1.5">
      <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: dot }} />
      <span className="text-[11px] font-semibold tracking-wide" style={{ color: text }}>
        {label}
      </span>
    </div>
  );
}
