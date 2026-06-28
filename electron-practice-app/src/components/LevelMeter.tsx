interface LevelMeterProps {
  level: number; // 0-1
  bars?: number;
  activeColor?: string;
  size?: "sm" | "md";
}

export default function LevelMeter({ level, bars = 10, activeColor = "#22c55e", size = "md" }: LevelMeterProps) {
  const litBars = Math.round(Math.max(0, Math.min(1, level)) * bars);
  const barWidth = size === "sm" ? 2 : 3;
  const height = size === "sm" ? 11 : 14;

  return (
    <div className="flex items-end gap-[2px]" style={{ height }}>
      {Array.from({ length: bars }).map((_, i) => {
        const barHeight = Math.min(height, Math.max(2, height * (0.35 + 0.065 * i)));
        return (
          <div
            key={i}
            style={{
              width: barWidth,
              height: barHeight,
              backgroundColor: i < litBars ? activeColor : "#1f2937",
              borderRadius: 1,
            }}
          />
        );
      })}
    </div>
  );
}
