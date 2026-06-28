import type { LayoutMode } from "../types";

interface LayoutSelectorProps {
  mode: LayoutMode;
  onChange: (mode: LayoutMode) => void;
}

export default function LayoutSelector({ mode, onChange }: LayoutSelectorProps) {
  return (
    <button
      onClick={() => onChange(mode === "vertical" ? "horizontal" : "vertical")}
      className="flex items-center gap-1 rounded-md border border-border-soft bg-card px-2 py-1 text-[11px] text-text-secondary hover:bg-white/5"
    >
      {mode === "vertical" ? "Vertical" : "Horizontal"}
      <span className="text-text-muted">{"\u25be"}</span>
    </button>
  );
}
