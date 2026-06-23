import { loadTrades, loadStrategies } from "./storage";
import { calcKpis, calcEquityCurve, calcDrawdown, groupBy, aggToRow } from "./metrics";
import { SESSION_LABEL, SESSION_ORDER } from "./session";
import type { DashboardData, Trade } from "./types";

function inRange(t: Trade, from?: string, to?: string) {
  const ref = t.close_time ?? t.open_time;
  const ts = new Date(ref).getTime();
  if (from && ts < new Date(from).getTime()) return false;
  if (to && ts > new Date(to).getTime()) return false;
  return true;
}

const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export async function getDashboard(
  userId: string,
  filters: { from?: string; to?: string } = {}
): Promise<DashboardData> {
  const all = loadTrades(userId).filter((t) => inRange(t, filters.from, filters.to));
  const strategies = loadStrategies(userId);
  const stratMap = new Map(strategies.map((s) => [s.id, s.name]));

  const kpis = calcKpis(all);
  const equity = calcEquityCurve(all);
  const drawdown = calcDrawdown(equity);

  const bySymbolMap = groupBy(all, (t) => t.symbol);
  const bySessionMap = groupBy(all, (t) => t.session ?? "other");
  const byDowMap = groupBy(all, (t) => {
    const ref = t.close_time ?? t.open_time;
    return String(new Date(ref).getUTCDay());
  });
  const byStratMap = groupBy(all, (t) => t.strategy_id ?? "__none__");

  const bySymbol = Array.from(bySymbolMap.entries())
    .map(([k, a]) => aggToRow(k, k, a))
    .sort((a, b) => b.pnl - a.pnl);

  const bySession = SESSION_ORDER
    .filter((s) => bySessionMap.has(s))
    .map((s) => aggToRow(s, SESSION_LABEL[s], bySessionMap.get(s)!));

  const byDayOfWeek = Array.from({ length: 7 }, (_, i) => i)
    .filter((i) => byDowMap.has(String(i)))
    .map((i) => aggToRow(String(i), DOW[i], byDowMap.get(String(i))!));

  const byStrategy = Array.from(byStratMap.entries())
    .map(([k, a]) =>
      aggToRow(k, k === "__none__" ? "(No strategy)" : stratMap.get(k) ?? "(Deleted)", a)
    )
    .sort((a, b) => b.pnl - a.pnl);

  return {
    kpis,
    equity,
    drawdown,
    breakdowns: { bySymbol, bySession, byDayOfWeek, byStrategy },
  };
}
