import { format } from "date-fns";
import type { Trade, Strategy } from "../../lib/types";
import { fmtMoney, fmtNum, fmtPrice } from "../../lib/money";
import { Badge } from "../ui/primitives";
import { SESSION_LABEL } from "../../lib/session";
import { Link } from "../../lib/router";
import { cn } from "../../utils/cn";

export function TradeTable({
  trades,
  strategies,
  currency,
}: {
  trades: Trade[];
  strategies: Strategy[];
  currency: string;
}) {
  const stratMap = new Map(strategies.map((s) => [s.id, s.name]));
  return (
    <div className="rounded-lg bg-[#11151C] border border-[#1E2530] overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm min-w-[1000px]">
          <thead>
            <tr className="text-[10px] uppercase tracking-wider text-[#5B6577] border-b border-[#1E2530] bg-[#0F131A]">
              <th className="text-left font-medium px-4 py-2.5">Symbol</th>
              <th className="text-left font-medium px-3 py-2.5">Side</th>
              <th className="text-right font-medium px-3 py-2.5">Qty</th>
              <th className="text-right font-medium px-3 py-2.5">Entry</th>
              <th className="text-right font-medium px-3 py-2.5">Exit</th>
              <th className="text-right font-medium px-3 py-2.5">R</th>
              <th className="text-right font-medium px-3 py-2.5">P&amp;L</th>
              <th className="text-left font-medium px-3 py-2.5">Session</th>
              <th className="text-left font-medium px-3 py-2.5">Strategy</th>
              <th className="text-left font-medium px-3 py-2.5">Opened</th>
              <th className="text-left font-medium px-4 py-2.5">Status</th>
            </tr>
          </thead>
          <tbody>
            {trades.map((t) => {
              const pnl = t.pnl ? Number(t.pnl) : null;
              return (
                <tr key={t.id} className="border-b border-[#1E2530] last:border-0 row-hover">
                  <td className="px-4 py-2.5">
                    <Link
                      to={`/trades/${t.id}`}
                      className="font-mono font-semibold text-[#E5E7EB] hover:text-[#3B82F6]"
                    >
                      {t.symbol}
                    </Link>
                  </td>
                  <td className="px-3 py-2.5">
                    <Badge variant={t.side === "long" ? "up" : "down"}>{t.side}</Badge>
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono text-[#8A93A6]">
                    {fmtNum(t.quantity, 4)}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono text-[#E5E7EB]">
                    {fmtPrice(t.entry_price, 4)}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono text-[#E5E7EB]">
                    {t.exit_price ? fmtPrice(t.exit_price, 4) : <span className="text-[#5B6577]">—</span>}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono">
                    {t.r_multiple ? (
                      <span
                        className={cn(
                          Number(t.r_multiple) > 0 ? "text-[#22C55E]" : Number(t.r_multiple) < 0 ? "text-[#EF4444]" : "text-[#8A93A6]"
                        )}
                      >
                        {fmtNum(t.r_multiple, 2, { showSign: true })}R
                      </span>
                    ) : (
                      <span className="text-[#5B6577]">—</span>
                    )}
                  </td>
                  <td
                    className={cn(
                      "px-3 py-2.5 text-right font-mono font-semibold",
                      pnl === null ? "text-[#5B6577]" : pnl > 0 ? "text-[#22C55E]" : pnl < 0 ? "text-[#EF4444]" : "text-[#8A93A6]"
                    )}
                  >
                    {pnl === null ? "—" : fmtMoney(pnl, currency, { showSign: true })}
                  </td>
                  <td className="px-3 py-2.5 text-[#8A93A6]">
                    {t.session ? SESSION_LABEL[t.session] : "—"}
                  </td>
                  <td className="px-3 py-2.5 text-[#8A93A6] max-w-[160px] truncate">
                    {t.strategy_id ? stratMap.get(t.strategy_id) ?? "—" : <span className="text-[#5B6577]">—</span>}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-[#8A93A6] whitespace-nowrap">
                    {format(new Date(t.open_time), "MMM d, HH:mm")}
                  </td>
                  <td className="px-4 py-2.5">
                    <Badge variant={t.status === "open" ? "blue" : "neutral"}>{t.status}</Badge>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
