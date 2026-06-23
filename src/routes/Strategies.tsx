import { useEffect, useState } from "react";
import { useAuth } from "../lib/auth-context";
import {
  listStrategies,
  upsertStrategy,
  deleteStrategy,
} from "../lib/strategies.functions";
import { listTrades } from "../lib/trades.functions";
import type { Strategy, Trade } from "../lib/types";
import { PageHeader } from "../components/layout/AppShell";
import { Button, Field, Input, Panel, Textarea, EmptyState } from "../components/ui/primitives";
import { fmtMoney, fmtPct } from "../lib/money";
import { D } from "../lib/money";

export function Strategies() {
  const { profile } = useAuth();
  const [strategies, setStrategies] = useState<Strategy[]>([]);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [editing, setEditing] = useState<Strategy | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function reload() {
    if (!profile) return;
    const [s, t] = await Promise.all([listStrategies(profile.id), listTrades(profile.id)]);
    setStrategies(s);
    setTrades(t);
  }

  useEffect(() => {
    reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile]);

  if (!profile) return null;

  function startEdit(s: Strategy | null) {
    setEditing(s);
    setName(s?.name ?? "");
    setDescription(s?.description ?? "");
    setError(null);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!profile) return;
    setError(null);
    setSubmitting(true);
    try {
      await upsertStrategy(profile.id, { id: editing?.id, name, description });
      setName("");
      setDescription("");
      setEditing(null);
      await reload();
    } catch (err: any) {
      setError(err?.message ?? "Failed to save");
    } finally {
      setSubmitting(false);
    }
  }

  async function remove(s: Strategy) {
    if (!profile) return;
    if (!confirm(`Delete strategy "${s.name}"? Trades using it will be unlinked.`)) return;
    await deleteStrategy(profile.id, s.id);
    await reload();
  }

  function stats(stratId: string) {
    const closed = trades.filter((t) => t.strategy_id === stratId && t.status === "closed" && t.pnl !== null);
    const pnl = closed.reduce((s, t) => s + D(t.pnl).toNumber(), 0);
    const wins = closed.filter((t) => D(t.pnl).toNumber() > 0).length;
    const wr = closed.length > 0 ? (wins / closed.length) * 100 : 0;
    return { count: closed.length, pnl, wr };
  }

  return (
    <div className="px-4 lg:px-8 py-6 max-w-5xl mx-auto">
      <PageHeader
        title="Strategies"
        subtitle="Tag your trades with the setups you trade. Performance shown per strategy."
      />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Panel className="lg:col-span-1 p-5 h-fit">
          <h3 className="text-sm font-semibold text-[#E5E7EB] mb-4">
            {editing ? "Edit strategy" : "New strategy"}
          </h3>
          <form onSubmit={submit} className="space-y-4">
            <Field label="Name" htmlFor="strat-name">
              <Input
                id="strat-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Opening Range Breakout"
                required
              />
            </Field>
            <Field label="Description" htmlFor="strat-desc" hint="(optional)">
              <Textarea
                id="strat-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Rules, entry triggers, risk model…"
              />
            </Field>
            {error && (
              <div className="rounded-md border border-[#EF4444]/40 bg-[#EF4444]/10 px-3 py-2 text-xs text-[#EF4444]">
                {error}
              </div>
            )}
            <div className="flex gap-2">
              <Button type="submit" disabled={submitting}>
                {editing ? "Save" : "Create"}
              </Button>
              {editing && (
                <Button type="button" variant="ghost" onClick={() => startEdit(null)}>
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </Panel>

        <div className="lg:col-span-2">
          {strategies.length === 0 ? (
            <Panel>
              <EmptyState
                title="No strategies yet"
                description="Define your trading setups so you can analyze which ones actually make money."
              />
            </Panel>
          ) : (
            <Panel className="overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-[10px] uppercase tracking-wider text-[#5B6577] border-b border-[#1E2530]">
                    <th className="text-left font-medium px-4 py-2.5">Name</th>
                    <th className="text-right font-medium px-3 py-2.5">Trades</th>
                    <th className="text-right font-medium px-3 py-2.5">Win %</th>
                    <th className="text-right font-medium px-3 py-2.5">P&amp;L</th>
                    <th className="px-4 py-2.5" />
                  </tr>
                </thead>
                <tbody>
                  {strategies.map((s) => {
                    const st = stats(s.id);
                    return (
                      <tr key={s.id} className="border-b border-[#1E2530] last:border-0 row-hover">
                        <td className="px-4 py-3">
                          <div className="font-medium text-[#E5E7EB]">{s.name}</div>
                          {s.description && (
                            <div className="text-xs text-[#8A93A6] mt-0.5 line-clamp-1">
                              {s.description}
                            </div>
                          )}
                        </td>
                        <td className="px-3 py-3 text-right font-mono text-[#8A93A6]">{st.count}</td>
                        <td className="px-3 py-3 text-right font-mono text-[#E5E7EB]">{fmtPct(st.wr)}</td>
                        <td
                          className={
                            "px-3 py-3 text-right font-mono font-semibold " +
                            (st.pnl > 0 ? "text-[#22C55E]" : st.pnl < 0 ? "text-[#EF4444]" : "text-[#8A93A6]")
                          }
                        >
                          {fmtMoney(st.pnl, profile.base_currency, { showSign: true })}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex gap-1">
                            <button
                              onClick={() => startEdit(s)}
                              className="text-xs text-[#8A93A6] hover:text-[#3B82F6] px-2 py-1"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => remove(s)}
                              className="text-xs text-[#8A93A6] hover:text-[#EF4444] px-2 py-1"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </Panel>
          )}
        </div>
      </div>
    </div>
  );
}
