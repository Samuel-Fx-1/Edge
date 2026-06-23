import type { ReactNode } from "react";
import { cn } from "../../utils/cn";

export function KpiCard({
  label,
  value,
  count,
  hint,
  tone = "neutral",
  icon,
}: {
  label: string;
  value: string;
  count: number;
  hint?: string;
  tone?: "neutral" | "up" | "down";
  icon?: ReactNode;
}) {
  const toneColor =
    tone === "up" ? "text-[#22C55E]" : tone === "down" ? "text-[#EF4444]" : "text-[#E5E7EB]";
  return (
    <div className="rounded-lg bg-[#11151C] border border-[#1E2530] p-4 flex flex-col gap-2">
      <div className="flex items-start justify-between gap-2">
        <div className="text-[11px] font-medium uppercase tracking-wider text-[#8A93A6]">
          {label}
        </div>
        {icon && <div className="text-[#5B6577]">{icon}</div>}
      </div>
      <div className={cn("font-mono text-2xl font-semibold leading-none", toneColor)}>{value}</div>
      <div className="flex items-center justify-between text-[11px] text-[#5B6577]">
        <span>{count.toLocaleString()} trade{count === 1 ? "" : "s"}</span>
        {hint && <span>{hint}</span>}
      </div>
    </div>
  );
}
