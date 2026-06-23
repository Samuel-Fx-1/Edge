import { loadTrades, saveTrades, loadStrategies, saveStrategies, uid } from "./storage";
import type { Strategy, Trade, Side } from "./types";
import { computePnl, computeR } from "./metrics";
import { sessionFromUTC } from "./session";
import { toStr } from "./money";

interface SeedDef {
  symbol: string;
  side: Side;
  qty: number;
  entry: number;
  exit: number;
  stop?: number;
  daysAgo: number;
  hour: number;
  strat: string;
  notes?: string;
}

const SEEDS: SeedDef[] = [
  { symbol: "EURUSD", side: "long",  qty: 10000, entry: 1.0820, exit: 1.0855, stop: 1.0805, daysAgo: 28, hour: 8,  strat: "London Breakout",  notes: "Clean break of Asian range, held into NY open." },
  { symbol: "EURUSD", side: "short", qty: 10000, entry: 1.0870, exit: 1.0858, stop: 1.0890, daysAgo: 27, hour: 13, strat: "London Breakout" },
  { symbol: "GBPUSD", side: "long",  qty: 8000,  entry: 1.2710, exit: 1.2680, stop: 1.2695, daysAgo: 25, hour: 9,  strat: "London Breakout", notes: "Stopped at lows. Bad entry, chased." },
  { symbol: "USDJPY", side: "long",  qty: 5000,  entry: 149.20, exit: 149.95, stop: 148.95, daysAgo: 24, hour: 1,  strat: "Tokyo Range" },
  { symbol: "USDJPY", side: "short", qty: 5000,  entry: 150.10, exit: 149.60, stop: 150.35, daysAgo: 22, hour: 14, strat: "NY Reversal" },
  { symbol: "AAPL",   side: "long",  qty: 50,    entry: 178.20, exit: 181.40, stop: 176.80, daysAgo: 21, hour: 14, strat: "Earnings Drift", notes: "Post-earnings drift, held 2 days." },
  { symbol: "AAPL",   side: "long",  qty: 50,    entry: 182.10, exit: 180.55, stop: 180.50, daysAgo: 18, hour: 15, strat: "Earnings Drift" },
  { symbol: "TSLA",   side: "short", qty: 30,    entry: 245.60, exit: 238.90, stop: 250.10, daysAgo: 17, hour: 15, strat: "NY Reversal", notes: "Failed bounce off VWAP." },
  { symbol: "BTCUSDT",side: "long",  qty: 0.15,  entry: 62100,  exit: 63800,  stop: 61200,  daysAgo: 15, hour: 2,  strat: "Tokyo Range" },
  { symbol: "BTCUSDT",side: "short", qty: 0.1,   entry: 65200,  exit: 64100,  stop: 65800,  daysAgo: 13, hour: 16, strat: "NY Reversal" },
  { symbol: "ETHUSDT",side: "long",  qty: 2.5,   entry: 3120,   exit: 3185,   stop: 3080,   daysAgo: 12, hour: 9,  strat: "London Breakout" },
  { symbol: "ETHUSDT",side: "short", qty: 2.0,   entry: 3210,   exit: 3245,   stop: 3245,   daysAgo: 11, hour: 14, strat: "NY Reversal", notes: "Full stop. Trend day, should have skipped." },
  { symbol: "SPY",    side: "long",  qty: 20,    entry: 512.40, exit: 515.20, stop: 510.80, daysAgo: 9,  hour: 14, strat: "Opening Drive" },
  { symbol: "SPY",    side: "long",  qty: 20,    entry: 516.10, exit: 518.30, stop: 514.90, daysAgo: 7,  hour: 15, strat: "Opening Drive" },
  { symbol: "QQQ",    side: "short", qty: 30,    entry: 448.20, exit: 445.10, stop: 450.50, daysAgo: 6,  hour: 16, strat: "NY Reversal" },
  { symbol: "EURUSD", side: "long",  qty: 12000, entry: 1.0780, exit: 1.0810, stop: 1.0765, daysAgo: 5,  hour: 8,  strat: "London Breakout" },
  { symbol: "GBPUSD", side: "short", qty: 8000,  entry: 1.2680, exit: 1.2640, stop: 1.2710, daysAgo: 4,  hour: 13, strat: "NY Reversal" },
  { symbol: "AAPL",   side: "long",  qty: 60,    entry: 184.50, exit: 187.20, stop: 183.20, daysAgo: 3,  hour: 14, strat: "Earnings Drift" },
  { symbol: "BTCUSDT",side: "long",  qty: 0.2,   entry: 66800,  exit: 68150,  stop: 66100,  daysAgo: 2,  hour: 10, strat: "London Breakout", notes: "Strong breakout, scaled out." },
  { symbol: "ES",     side: "short", qty: 1,     entry: 5240,   exit: 5232,   stop: 5248,   daysAgo: 1,  hour: 15, strat: "NY Reversal" },
];

export function ensureSeed(userId: string) {
  const existing = loadTrades(userId);
  if (existing.length > 0) return;

  // create strategies
  const stratNames = Array.from(new Set(SEEDS.map((s) => s.strat)));
  const strategies: Strategy[] = stratNames.map((name) => ({
    id: uid(),
    user_id: userId,
    name,
    description: "",
    created_at: new Date().toISOString(),
  }));
  saveStrategies(userId, [...loadStrategies(userId), ...strategies]);
  const stratMap = new Map(strategies.map((s) => [s.name, s.id]));

  const trades: Trade[] = SEEDS.map((s) => {
    const open = new Date();
    open.setUTCDate(open.getUTCDate() - s.daysAgo);
    open.setUTCHours(s.hour, Math.floor(Math.random() * 60), 0, 0);
    const close = new Date(open.getTime() + (45 + Math.random() * 240) * 60000);

    const base = {
      side: s.side,
      entry_price: String(s.entry),
      exit_price: String(s.exit),
      quantity: String(s.qty),
      commission: "0",
      stop_loss: s.stop != null ? String(s.stop) : null,
    };
    const pnl = computePnl(base as any);
    const r = computeR(base as any);

    return {
      id: uid(),
      user_id: userId,
      symbol: s.symbol,
      side: s.side,
      entry_price: String(s.entry),
      exit_price: String(s.exit),
      quantity: String(s.qty),
      open_time: open.toISOString(),
      close_time: close.toISOString(),
      stop_loss: s.stop != null ? String(s.stop) : null,
      take_profit: null,
      pnl: pnl ? toStr(pnl) : null,
      commission: "0",
      r_multiple: r ? toStr(r) : null,
      strategy_id: stratMap.get(s.strat) ?? null,
      session: sessionFromUTC(open.toISOString()),
      notes: s.notes ?? "",
      screenshots: [],
      status: "closed",
      broker_ticket_id: null,
      created_at: open.toISOString(),
      updated_at: close.toISOString(),
    } as Trade;
  });

  saveTrades(userId, trades);
}
