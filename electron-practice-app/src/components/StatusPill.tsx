import type { SessionStatus } from "../types";

const STATES: Record<SessionStatus, { dotClass: string; textClass: string; label: string }> = {
  listening: { dotClass: "bg-green",        textClass: "text-green-soft", label: "LISTENING" },
  asking:    { dotClass: "bg-purple",       textClass: "text-purple",     label: "ASKING"    },
  idle:      { dotClass: "bg-text-locked",  textClass: "text-text-muted", label: "IDLE"      },
};

export default function StatusPill({ status }: { status: SessionStatus }) {
  const { dotClass, textClass, label } = STATES[status];
  return (
    <div className="flex items-center gap-1.5 rounded-lg bg-green-bg px-2.5 py-1.5">
      <span className={`inline-block h-2 w-2 rounded-full ${dotClass}`} />
      <span className={`text-[11px] font-semibold tracking-wide ${textClass}`}>{label}</span>
    </div>
  );
}
