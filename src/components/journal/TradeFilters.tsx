import type { Strategy, TradeFilters as TF } from "../../lib/types";
import { Input, Select } from "../ui/primitives";
import { SESSION_LABEL, SESSION_ORDER } from "../../lib/session";

export function TradeFilters({
  filters,
  onChange,
  strategies,
}: {
  filters: TF;
  onChange: (f: TF) => void;
  strategies: Strategy[];
}) {
  const set = <K extends keyof TF>(k: K, v: TF[K]) => onChange({ ...filters, [k]: v });

  return (
    <div className="rounded-lg bg-[#11151C] border border-[#1E2530] p-3">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
        <Input
          placeholder="Search symbol/notes…"
          value={filters.search ?? ""}
          onChange={(e) => set("search", e.target.value)}
        />
        <Select value={filters.side ?? ""} onChange={(e) => set("side", e.target.value as any)}>
          <option value="">All sides</option>
          <option value="long">Long</option>
          <option value="short">Short</option>
        </Select>
        <Select value={filters.status ?? ""} onChange={(e) => set("status", e.target.value as any)}>
          <option value="">All status</option>
          <option value="open">Open</option>
          <option value="closed">Closed</option>
        </Select>
        <Select value={filters.session ?? ""} onChange={(e) => set("session", e.target.value as any)}>
          <option value="">All sessions</option>
          {SESSION_ORDER.map((s) => (
            <option key={s} value={s}>
              {SESSION_LABEL[s]}
            </option>
          ))}
        </Select>
        <Select value={filters.strategy_id ?? ""} onChange={(e) => set("strategy_id", e.target.value as any)}>
          <option value="">All strategies</option>
          {strategies.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </Select>
        <button
          type="button"
          onClick={() => onChange({})}
          className="h-9 px-3 text-xs rounded-md border border-[#1E2530] text-[#8A93A6] hover:text-[#E5E7EB] hover:bg-[#161B24] transition-colors"
        >
          Reset
        </button>
      </div>
    </div>
  );
}
