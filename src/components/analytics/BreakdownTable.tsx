import type { BreakdownRow } from "../../lib/types";
import { fmtMoney, fmtNum, fmtPct } from "../../lib/money";
import { cn } from "../../utils/cn";

export function BreakdownTable({
  title,
  rows,
  currency = "USD",
}: {
  title: string;
  rows: BreakdownRow[];
  currency?: string;
}) {
  return (
    <div className="rounded-lg bg-[#11151C] border border-[#1E2530] overflow-hidden">
      <div className="px-4 py-3 border-b border-[#1E2530] flex items-center justify-between">
        <h3 className="text-sm font-semibold text-[#E5E7EB]">{title}</h3>
        <span className="text-[11px] text-[#5B6577]">{rows.length} {rows.length === 1 ? "group" : "groups"}</span>
      </div>
      {rows.length === 0 ? (
        <div className="px-4 py-8 text-center text-sm text-[#5B6577]">No data</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[10px] uppercase tracking-wider text-[#5B6577] border-b border-[#1E2530]">
                <th className="text-left font-medium px-4 py-2">Group</th>
                <th className="text-right font-medium px-3 py-2">Trades</th>
                <th className="text-right font-medium px-3 py-2">Win %</th>
                <th className="text-right font-medium px-3 py-2">PF</th>
                <th className="text-right font-medium px-3 py-2">Avg</th>
                <th className="text-right font-medium px-4 py-2">P&amp;L</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.key} className="row-hover border-b border-[#1E2530] last:border-0">
                  <td className="px-4 py-2 font-medium text-[#E5E7EB]">{r.label}</td>
                  <td className="px-3 py-2 text-right font-mono text-[#8A93A6]">{r.trades}</td>
                  <td className="px-3 py-2 text-right font-mono text-[#E5E7EB]">{fmtPct(r.winRate)}</td>
                  <td className="px-3 py-2 text-right font-mono text-[#8A93A6]">
                    {isFinite(r.profitFactor) ? fmtNum(r.profitFactor) : "∞"}
                  </td>
                  <td
                    className={cn(
                      "px-3 py-2 text-right font-mono",
                      r.avgPnl > 0 ? "text-[#22C55E]" : r.avgPnl < 0 ? "text-[#EF4444]" : "text-[#8A93A6]"
                    )}
                  >
                    {fmtMoney(r.avgPnl, currency)}
                  </td>
                  <td
                    className={cn(
                      "px-4 py-2 text-right font-mono font-semibold",
                      r.pnl > 0 ? "text-[#22C55E]" : r.pnl < 0 ? "text-[#EF4444]" : "text-[#8A93A6]"
                    )}
                  >
                    {fmtMoney(r.pnl, currency, { showSign: true })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
