import { z } from "zod";
import { loadTrades, saveTrades, uid } from "./storage";
import { computePnl, computeR } from "./metrics";
import { sessionFromUTC } from "./session";
import { D, toStr } from "./money";
import type { Trade, TradeFilters } from "./types";

const sideSchema = z.enum(["long", "short"]);
const statusSchema = z.enum(["open", "closed"]);

export const tradeInputSchema = z.object({
  id: z.string().optional(),
  symbol: z.string().min(1, "Symbol is required").max(20),
  side: sideSchema,
  entry_price: z.string().min(1, "Entry price is required"),
  exit_price: z.string().nullable().optional(),
  quantity: z.string().min(1, "Quantity is required"),
  open_time: z.string().min(1, "Open time is required"),
  close_time: z.string().nullable().optional(),
  stop_loss: z.string().nullable().optional(),
  take_profit: z.string().nullable().optional(),
  commission: z.string().optional().default("0"),
  strategy_id: z.string().nullable().optional(),
  notes: z.string().optional().default(""),
  screenshots: z.array(z.string()).optional().default([]),
  status: statusSchema,
  broker_ticket_id: z.string().nullable().optional(),
});

export type TradeInput = z.input<typeof tradeInputSchema>;

function normalizeNullable(v: string | null | undefined): string | null {
  if (v === null || v === undefined) return null;
  const t = String(v).trim();
  return t === "" ? null : t;
}

function buildTrade(userId: string, input: z.output<typeof tradeInputSchema>, existing?: Trade): Trade {
  const exit_price = normalizeNullable(input.exit_price);
  const close_time = normalizeNullable(input.close_time);
  const stop_loss = normalizeNullable(input.stop_loss);
  const take_profit = normalizeNullable(input.take_profit);
  const commission = input.commission && input.commission.trim() !== "" ? input.commission : "0";

  // If marked closed but missing fields, fall back to open
  const status = input.status === "closed" && exit_price && close_time ? "closed" : "open";

  const base: Trade = existing
    ? { ...existing }
    : {
        id: input.id || uid(),
        user_id: userId,
        symbol: input.symbol.toUpperCase(),
        side: input.side,
        entry_price: input.entry_price,
        exit_price,
        quantity: input.quantity,
        open_time: input.open_time,
        close_time,
        stop_loss,
        take_profit,
        pnl: null,
        commission,
        r_multiple: null,
        strategy_id: normalizeNullable(input.strategy_id ?? null),
        session: sessionFromUTC(input.open_time),
        notes: input.notes ?? "",
        screenshots: input.screenshots ?? [],
        status,
        broker_ticket_id: normalizeNullable(input.broker_ticket_id ?? null),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

  // For existing, overwrite fields
  base.symbol = input.symbol.toUpperCase();
  base.side = input.side;
  base.entry_price = input.entry_price;
  base.exit_price = exit_price;
  base.quantity = input.quantity;
  base.open_time = input.open_time;
  base.close_time = close_time;
  base.stop_loss = stop_loss;
  base.take_profit = take_profit;
  base.commission = commission;
  base.strategy_id = normalizeNullable(input.strategy_id ?? null);
  base.session = sessionFromUTC(input.open_time);
  base.notes = input.notes ?? base.notes;
  base.screenshots = input.screenshots ?? base.screenshots;
  base.status = status;
  base.broker_ticket_id = normalizeNullable(input.broker_ticket_id ?? null);
  base.updated_at = new Date().toISOString();

  // Compute P&L + R if closed
  if (base.status === "closed") {
    const pnl = computePnl(base);
    base.pnl = pnl ? toStr(pnl) : null;
    const r = computeR(base);
    base.r_multiple = r ? toStr(r) : null;
  } else {
    base.pnl = null;
    base.r_multiple = null;
  }

  return base;
}

export async function listTrades(userId: string, filters: TradeFilters = {}): Promise<Trade[]> {
  let trades = loadTrades(userId);

  if (filters.symbol) {
    const q = filters.symbol.toUpperCase();
    trades = trades.filter((t) => t.symbol.includes(q));
  }
  if (filters.side) trades = trades.filter((t) => t.side === filters.side);
  if (filters.status) trades = trades.filter((t) => t.status === filters.status);
  if (filters.strategy_id) trades = trades.filter((t) => t.strategy_id === filters.strategy_id);
  if (filters.session) trades = trades.filter((t) => t.session === filters.session);
  if (filters.from) {
    const f = new Date(filters.from).getTime();
    trades = trades.filter((t) => new Date(t.open_time).getTime() >= f);
  }
  if (filters.to) {
    const to = new Date(filters.to).getTime();
    trades = trades.filter((t) => new Date(t.open_time).getTime() <= to);
  }
  if (filters.search) {
    const q = filters.search.toLowerCase();
    trades = trades.filter(
      (t) => t.symbol.toLowerCase().includes(q) || t.notes.toLowerCase().includes(q)
    );
  }

  // Sort: closed by close_time desc, open by open_time desc; open trades floated to top
  trades.sort((a, b) => {
    if (a.status !== b.status) return a.status === "open" ? -1 : 1;
    const at = new Date(a.close_time ?? a.open_time).getTime();
    const bt = new Date(b.close_time ?? b.open_time).getTime();
    return bt - at;
  });
  return trades;
}

export async function getTrade(userId: string, id: string): Promise<Trade | null> {
  const all = loadTrades(userId);
  return all.find((t) => t.id === id) ?? null;
}

export async function createTrade(userId: string, input: TradeInput): Promise<Trade> {
  const parsed = tradeInputSchema.parse(input);
  // Validate numerics
  if (D(parsed.entry_price).isNaN()) throw new Error("Entry price must be a number");
  if (D(parsed.quantity).lte(0)) throw new Error("Quantity must be greater than zero");
  const trade = buildTrade(userId, parsed);
  const all = loadTrades(userId);
  all.push(trade);
  saveTrades(userId, all);
  return trade;
}

export async function updateTrade(userId: string, input: TradeInput & { id: string }): Promise<Trade> {
  const parsed = tradeInputSchema.parse(input);
  const all = loadTrades(userId);
  const idx = all.findIndex((t) => t.id === input.id);
  if (idx === -1) throw new Error("Trade not found");
  const updated = buildTrade(userId, parsed, all[idx]);
  all[idx] = updated;
  saveTrades(userId, all);
  return updated;
}

export async function deleteTrade(userId: string, id: string): Promise<void> {
  const all = loadTrades(userId);
  saveTrades(userId, all.filter((t) => t.id !== id));
}
