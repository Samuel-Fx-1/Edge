import { useEffect, useState } from "react";
import type { Trade, Strategy, Side, Status } from "../../lib/types";
import { Button, Field, Input, Select, Textarea } from "../ui/primitives";
import { computePnl } from "../../lib/metrics";
import { fmtMoney } from "../../lib/money";
import { sessionFromUTC, SESSION_LABEL } from "../../lib/session";

interface FormState {
  symbol: string;
  side: Side;
  status: Status;
  entry_price: string;
  exit_price: string;
  quantity: string;
  open_time: string;
  close_time: string;
  stop_loss: string;
  take_profit: string;
  commission: string;
  strategy_id: string;
  notes: string;
}

function toLocalInputValue(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function fromLocalInputValue(v: string): string {
  if (!v) return "";
  return new Date(v).toISOString();
}

function initial(trade?: Trade | null): FormState {
  if (trade) {
    return {
      symbol: trade.symbol,
      side: trade.side,
      status: trade.status,
      entry_price: trade.entry_price,
      exit_price: trade.exit_price ?? "",
      quantity: trade.quantity,
      open_time: toLocalInputValue(trade.open_time),
      close_time: toLocalInputValue(trade.close_time),
      stop_loss: trade.stop_loss ?? "",
      take_profit: trade.take_profit ?? "",
      commission: trade.commission ?? "0",
      strategy_id: trade.strategy_id ?? "",
      notes: trade.notes ?? "",
    };
  }
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const local = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
  return {
    symbol: "",
    side: "long",
    status: "closed",
    entry_price: "",
    exit_price: "",
    quantity: "",
    open_time: local,
    close_time: local,
    stop_loss: "",
    take_profit: "",
    commission: "0",
    strategy_id: "",
    notes: "",
  };
}

export function TradeForm({
  trade,
  strategies,
  currency,
  onSubmit,
  onCancel,
  submitting,
}: {
  trade?: Trade | null;
  strategies: Strategy[];
  currency: string;
  onSubmit: (data: any) => Promise<void> | void;
  onCancel: () => void;
  submitting?: boolean;
}) {
  const [state, setState] = useState<FormState>(() => initial(trade));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setState(initial(trade));
  }, [trade]);

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) =>
    setState((s) => ({ ...s, [k]: v }));

  // live P&L preview
  let livePnl: number | null = null;
  if (state.status === "closed" && state.entry_price && state.exit_price && state.quantity) {
    const p = computePnl({
      side: state.side,
      entry_price: state.entry_price,
      exit_price: state.exit_price,
      quantity: state.quantity,
      commission: state.commission || "0",
    });
    if (p) livePnl = p.toNumber();
  }

  const liveSession = state.open_time
    ? SESSION_LABEL[sessionFromUTC(fromLocalInputValue(state.open_time))]
    : null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      const payload = {
        ...(trade?.id ? { id: trade.id } : {}),
        symbol: state.symbol.trim(),
        side: state.side,
        status: state.status,
        entry_price: state.entry_price.trim(),
        exit_price: state.exit_price.trim() || null,
        quantity: state.quantity.trim(),
        open_time: fromLocalInputValue(state.open_time),
        close_time: state.close_time.trim() ? fromLocalInputValue(state.close_time) : null,
        stop_loss: state.stop_loss.trim() || null,
        take_profit: state.take_profit.trim() || null,
        commission: state.commission.trim() || "0",
        strategy_id: state.strategy_id || null,
        notes: state.notes,
      };
      await onSubmit(payload);
    } catch (err: any) {
      setError(err?.message ?? "Something went wrong");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Field label="Symbol" htmlFor="symbol">
          <Input
            id="symbol"
            placeholder="EURUSD, AAPL, BTCUSDT…"
            value={state.symbol}
            onChange={(e) => set("symbol", e.target.value)}
            required
            className="font-mono uppercase"
            autoComplete="off"
          />
        </Field>
        <Field label="Side">
          <div className="grid grid-cols-2 gap-2">
            {(["long", "short"] as Side[]).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => set("side", s)}
                className={
                  "h-9 rounded-md text-sm font-medium border transition-colors capitalize " +
                  (state.side === s
                    ? s === "long"
                      ? "bg-[#22C55E]/10 border-[#22C55E]/40 text-[#22C55E]"
                      : "bg-[#EF4444]/10 border-[#EF4444]/40 text-[#EF4444]"
                    : "bg-[#0B0E13] border-[#1E2530] text-[#8A93A6] hover:text-[#E5E7EB]")
                }
              >
                {s}
              </button>
            ))}
          </div>
        </Field>
        <Field label="Status">
          <div className="grid grid-cols-2 gap-2">
            {(["open", "closed"] as Status[]).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => set("status", s)}
                className={
                  "h-9 rounded-md text-sm font-medium border transition-colors capitalize " +
                  (state.status === s
                    ? "bg-[#1A2030] border-[#3B82F6]/40 text-[#3B82F6]"
                    : "bg-[#0B0E13] border-[#1E2530] text-[#8A93A6] hover:text-[#E5E7EB]")
                }
              >
                {s}
              </button>
            ))}
          </div>
        </Field>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Field label="Entry price" htmlFor="entry_price">
          <Input
            id="entry_price"
            type="number"
            step="any"
            inputMode="decimal"
            placeholder="0.00"
            value={state.entry_price}
            onChange={(e) => set("entry_price", e.target.value)}
            required
            className="font-mono"
          />
        </Field>
        <Field label="Exit price" htmlFor="exit_price" hint={state.status === "open" ? "(optional)" : ""}>
          <Input
            id="exit_price"
            type="number"
            step="any"
            inputMode="decimal"
            placeholder="0.00"
            value={state.exit_price}
            onChange={(e) => set("exit_price", e.target.value)}
            required={state.status === "closed"}
            className="font-mono"
          />
        </Field>
        <Field label="Quantity" htmlFor="quantity">
          <Input
            id="quantity"
            type="number"
            step="any"
            inputMode="decimal"
            placeholder="0"
            value={state.quantity}
            onChange={(e) => set("quantity", e.target.value)}
            required
            className="font-mono"
          />
        </Field>
        <Field label="Commission" htmlFor="commission">
          <Input
            id="commission"
            type="number"
            step="any"
            inputMode="decimal"
            placeholder="0.00"
            value={state.commission}
            onChange={(e) => set("commission", e.target.value)}
            className="font-mono"
          />
        </Field>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="Open time" htmlFor="open_time" hint={liveSession ? `→ ${liveSession} session` : ""}>
          <Input
            id="open_time"
            type="datetime-local"
            value={state.open_time}
            onChange={(e) => set("open_time", e.target.value)}
            required
            className="font-mono"
          />
        </Field>
        <Field label="Close time" htmlFor="close_time" hint={state.status === "open" ? "(optional)" : ""}>
          <Input
            id="close_time"
            type="datetime-local"
            value={state.close_time}
            onChange={(e) => set("close_time", e.target.value)}
            required={state.status === "closed"}
            className="font-mono"
          />
        </Field>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Field label="Stop loss" htmlFor="stop_loss" hint="(for R-multiple)">
          <Input
            id="stop_loss"
            type="number"
            step="any"
            inputMode="decimal"
            placeholder="0.00"
            value={state.stop_loss}
            onChange={(e) => set("stop_loss", e.target.value)}
            className="font-mono"
          />
        </Field>
        <Field label="Take profit" htmlFor="take_profit" hint="(optional)">
          <Input
            id="take_profit"
            type="number"
            step="any"
            inputMode="decimal"
            placeholder="0.00"
            value={state.take_profit}
            onChange={(e) => set("take_profit", e.target.value)}
            className="font-mono"
          />
        </Field>
        <Field label="Strategy" htmlFor="strategy_id">
          <Select
            id="strategy_id"
            value={state.strategy_id}
            onChange={(e) => set("strategy_id", e.target.value)}
          >
            <option value="">— None —</option>
            {strategies.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <Field label="Notes" htmlFor="notes">
        <Textarea
          id="notes"
          placeholder="Setup, emotions, screenshots links, lessons learned…"
          value={state.notes}
          onChange={(e) => set("notes", e.target.value)}
        />
      </Field>

      {livePnl !== null && (
        <div className="rounded-md border border-[#1E2530] bg-[#0B0E13] px-4 py-3 flex items-center justify-between">
          <span className="text-xs uppercase tracking-wider text-[#8A93A6]">Computed P&amp;L</span>
          <span
            className={
              "font-mono text-lg font-semibold " +
              (livePnl > 0 ? "text-[#22C55E]" : livePnl < 0 ? "text-[#EF4444]" : "text-[#E5E7EB]")
            }
          >
            {fmtMoney(livePnl, currency, { showSign: true })}
          </span>
        </div>
      )}

      {error && (
        <div className="rounded-md border border-[#EF4444]/40 bg-[#EF4444]/10 px-3 py-2 text-sm text-[#EF4444]">
          {error}
        </div>
      )}

      <div className="flex items-center justify-end gap-2 pt-2">
        <Button type="button" variant="ghost" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving…" : trade ? "Save changes" : "Add trade"}
        </Button>
      </div>
    </form>
  );
}
