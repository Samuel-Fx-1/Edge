import Decimal from "decimal.js";
import { D } from "./money";
import type { Trade, KpiValue } from "./types";

/** Compute P&L for a closed trade. Long: (exit-entry)*qty - commission. Short inverse. */
export function computePnl(t: Pick<Trade, "side" | "entry_price" | "exit_price" | "quantity" | "commission">): Decimal | null {
  if (!t.exit_price) return null;
  const entry = D(t.entry_price);
  const exit = D(t.exit_price);
  const qty = D(t.quantity);
  const commission = D(t.commission);
  const diff = t.side === "long" ? exit.minus(entry) : entry.minus(exit);
  return diff.times(qty).minus(commission);
}

/** R-multiple: realized pnl per unit / |entry - stop|. */
export function computeR(t: Pick<Trade, "side" | "entry_price" | "exit_price" | "quantity" | "commission" | "stop_loss">): Decimal | null {
  if (!t.stop_loss || !t.exit_price) return null;
  const pnl = computePnl(t);
  if (!pnl) return null;
  const qty = D(t.quantity);
  if (qty.isZero()) return null;
  const perUnit = pnl.dividedBy(qty);
  const risk = D(t.entry_price).minus(D(t.stop_loss)).abs();
  if (risk.isZero()) return null;
  return perUnit.dividedBy(risk);
}

export interface ClosedTrade extends Trade {
  pnl: string;
  close_time: string;
}

export function getClosedTrades(trades: Trade[]): ClosedTrade[] {
  return trades
    .filter((t): t is ClosedTrade => t.status === "closed" && t.pnl !== null && t.close_time !== null)
    .sort((a, b) => new Date(a.close_time).getTime() - new Date(b.close_time).getTime());
}

const kpi = (value: number, count: number): KpiValue => ({ value, count });

export function calcKpis(trades: Trade[]) {
  const closed = getClosedTrades(trades);
  const n = closed.length;
  const pnls = closed.map((t) => D(t.pnl).toNumber());
  const wins = pnls.filter((p) => p > 0);
  const losses = pnls.filter((p) => p < 0);
  const totalPnl = pnls.reduce((s, p) => s + p, 0);
  const sumWins = wins.reduce((s, p) => s + p, 0);
  const sumLosses = Math.abs(losses.reduce((s, p) => s + p, 0));
  const winRate = n > 0 ? (wins.length / n) * 100 : 0;
  const pf = sumLosses > 0 ? sumWins / sumLosses : sumWins > 0 ? Infinity : 0;
  const avgWin = wins.length > 0 ? sumWins / wins.length : 0;
  const avgLoss = losses.length > 0 ? -sumLosses / losses.length : 0;
  const expectancy = n > 0 ? totalPnl / n : 0;

  // equity & drawdown
  let eq = 0;
  let peak = 0;
  let maxDD = 0;
  for (const p of pnls) {
    eq += p;
    if (eq > peak) peak = eq;
    const dd = eq - peak;
    if (dd < maxDD) maxDD = dd;
  }

  // Sharpe on daily returns (rf=0). Bucket P&L by close date.
  const dayMap = new Map<string, number>();
  for (const t of closed) {
    const d = t.close_time.slice(0, 10);
    dayMap.set(d, (dayMap.get(d) ?? 0) + D(t.pnl).toNumber());
  }
  const daily = Array.from(dayMap.values());
  let sharpe = 0;
  if (daily.length > 1) {
    const mean = daily.reduce((s, x) => s + x, 0) / daily.length;
    const variance = daily.reduce((s, x) => s + (x - mean) ** 2, 0) / (daily.length - 1);
    const std = Math.sqrt(variance);
    sharpe = std > 0 ? (mean / std) * Math.sqrt(252) : 0;
  }

  return {
    totalPnl: kpi(totalPnl, n),
    winRate: kpi(winRate, n),
    profitFactor: kpi(pf, n),
    avgWin: kpi(avgWin, wins.length),
    avgLoss: kpi(avgLoss, losses.length),
    maxDrawdown: kpi(maxDD, n),
    expectancy: kpi(expectancy, n),
    sharpe: kpi(sharpe, daily.length),
  };
}

export function calcEquityCurve(trades: Trade[]): { t: string; equity: number }[] {
  const closed = getClosedTrades(trades);
  let eq = 0;
  const out: { t: string; equity: number }[] = [];
  if (closed.length === 0) return out;
  out.push({ t: closed[0].close_time, equity: 0 });
  for (const t of closed) {
    eq += D(t.pnl).toNumber();
    out.push({ t: t.close_time, equity: eq });
  }
  return out;
}

export function calcDrawdown(equity: { t: string; equity: number }[]): { t: string; dd: number }[] {
  let peak = -Infinity;
  return equity.map((p) => {
    if (p.equity > peak) peak = p.equity;
    return { t: p.t, dd: p.equity - peak };
  });
}

export interface GroupAgg {
  trades: number;
  wins: number;
  losses: number;
  pnl: number;
  sumWins: number;
  sumLosses: number;
}

function emptyAgg(): GroupAgg {
  return { trades: 0, wins: 0, losses: 0, pnl: 0, sumWins: 0, sumLosses: 0 };
}

export function groupBy<K extends string>(
  trades: Trade[],
  keyFn: (t: Trade) => K | null
): Map<K, GroupAgg> {
  const map = new Map<K, GroupAgg>();
  for (const t of getClosedTrades(trades)) {
    const k = keyFn(t);
    if (k === null) continue;
    const agg = map.get(k) ?? emptyAgg();
    const p = D(t.pnl).toNumber();
    agg.trades += 1;
    agg.pnl += p;
    if (p > 0) {
      agg.wins += 1;
      agg.sumWins += p;
    } else if (p < 0) {
      agg.losses += 1;
      agg.sumLosses += Math.abs(p);
    }
    map.set(k, agg);
  }
  return map;
}

export function aggToRow(key: string, label: string, a: GroupAgg) {
  const winRate = a.trades > 0 ? (a.wins / a.trades) * 100 : 0;
  const pf = a.sumLosses > 0 ? a.sumWins / a.sumLosses : a.sumWins > 0 ? Infinity : 0;
  const avgPnl = a.trades > 0 ? a.pnl / a.trades : 0;
  return { key, label, trades: a.trades, wins: a.wins, losses: a.losses, winRate, pnl: a.pnl, avgPnl, profitFactor: pf };
}
