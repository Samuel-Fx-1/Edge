import { useEffect, useState } from "react";
import { useAuth } from "../lib/auth-context";
import { useRouter, Link, matchRoute } from "../lib/router";
import { listTrades, getTrade, createTrade, updateTrade, deleteTrade } from "../lib/trades.functions";
import { listStrategies } from "../lib/strategies.functions";
import type { Trade, Strategy, TradeFilters as TF } from "../lib/types";
import { PageHeader } from "../components/layout/AppShell";
import { Button, EmptyState, Panel, Badge } from "../components/ui/primitives";
import { TradeTable } from "../components/journal/TradeTable";
import { TradeFilters } from "../components/journal/TradeFilters";
import { TradeForm } from "../components/journal/TradeForm";
import { fmtMoney, fmtNum, fmtPrice } from "../lib/money";
import { format } from "date-fns";
import { SESSION_LABEL } from "../lib/session";

export function TradesIndex() {
  const { profile } = useAuth();
  const [trades, setTrades] = useState<Trade[]>([]);
  const [strategies, setStrategies] = useState<Strategy[]>([]);
  const [filters, setFilters] = useState<TF>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;
    let alive = true;
    setLoading(true);
    Promise.all([listTrades(profile.id, filters), listStrategies(profile.id)]).then(([t, s]) => {
      if (!alive) return;
      setTrades(t);
      setStrategies(s);
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, [profile, filters]);

  if (!profile) return null;

  return (
    <div className="px-4 lg:px-8 py-6 max-w-[1400px] mx-auto">
      <PageHeader
        title="Trades"
        subtitle={`${trades.length} ${trades.length === 1 ? "trade" : "trades"} matching filters`}
        actions={
          <Link to="/trades/new">
            <Button>+ New trade</Button>
          </Link>
        }
      />
      <div className="space-y-4">
        <TradeFilters filters={filters} onChange={setFilters} strategies={strategies} />
        {loading ? (
          <div className="text-sm text-[#5B6577]">Loading…</div>
        ) : trades.length === 0 ? (
          <Panel>
            <EmptyState
              title="No trades to show"
              description={Object.keys(filters).some((k) => (filters as any)[k]) ? "Try clearing your filters or log a new trade." : "Start by logging your first trade."}
              action={
                <Link to="/trades/new">
                  <Button>+ New trade</Button>
                </Link>
              }
            />
          </Panel>
        ) : (
          <TradeTable trades={trades} strategies={strategies} currency={profile.base_currency} />
        )}
      </div>
    </div>
  );
}

export function TradeNew() {
  const { profile } = useAuth();
  const { navigate } = useRouter();
  const [strategies, setStrategies] = useState<Strategy[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!profile) return;
    listStrategies(profile.id).then(setStrategies);
  }, [profile]);

  if (!profile) return null;

  return (
    <div className="px-4 lg:px-8 py-6 max-w-3xl mx-auto">
      <PageHeader title="New trade" subtitle="Log a new entry into your journal." />
      <Panel className="p-6">
        <TradeForm
          strategies={strategies}
          currency={profile.base_currency}
          submitting={submitting}
          onCancel={() => navigate("/trades")}
          onSubmit={async (data) => {
            setSubmitting(true);
            try {
              await createTrade(profile.id, data);
              navigate("/trades");
            } finally {
              setSubmitting(false);
            }
          }}
        />
      </Panel>
    </div>
  );
}

export function TradeDetail({ tradeId }: { tradeId: string }) {
  const { profile } = useAuth();
  const { navigate } = useRouter();
  const [trade, setTrade] = useState<Trade | null | undefined>(undefined);
  const [strategies, setStrategies] = useState<Strategy[]>([]);
  const [editing, setEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!profile) return;
    let alive = true;
    Promise.all([getTrade(profile.id, tradeId), listStrategies(profile.id)]).then(([t, s]) => {
      if (!alive) return;
      setTrade(t);
      setStrategies(s);
    });
    return () => {
      alive = false;
    };
  }, [profile, tradeId]);

  if (!profile) return null;
  if (trade === undefined) return <div className="px-8 py-6 text-sm text-[#5B6577]">Loading…</div>;
  if (trade === null)
    return (
      <div className="px-8 py-12">
        <EmptyState
          title="Trade not found"
          description="It may have been deleted."
          action={
            <Link to="/trades">
              <Button variant="outline">← Back to trades</Button>
            </Link>
          }
        />
      </div>
    );

  const currency = profile.base_currency;
  const pnl = trade.pnl ? Number(trade.pnl) : null;
  const stratName = trade.strategy_id ? strategies.find((s) => s.id === trade.strategy_id)?.name : null;

  return (
    <div className="px-4 lg:px-8 py-6 max-w-4xl mx-auto">
      <div className="mb-4">
        <Link to="/trades" className="text-xs text-[#8A93A6] hover:text-[#E5E7EB]">
          ← All trades
        </Link>
      </div>
      <PageHeader
        title={
          (
            <span className="flex items-center gap-3">
              <span className="font-mono">{trade.symbol}</span>
              <Badge variant={trade.side === "long" ? "up" : "down"}>{trade.side}</Badge>
              <Badge variant={trade.status === "open" ? "blue" : "neutral"}>{trade.status}</Badge>
            </span>
          ) as any
        }
        subtitle={`Opened ${format(new Date(trade.open_time), "PPpp")}`}
        actions={
          editing ? null : (
            <>
              <Button variant="outline" onClick={() => setEditing(true)}>
                Edit
              </Button>
              <Button
                variant="danger"
                onClick={async () => {
                  if (!confirm("Delete this trade? This cannot be undone.")) return;
                  await deleteTrade(profile.id, trade.id);
                  navigate("/trades");
                }}
              >
                Delete
              </Button>
            </>
          )
        }
      />

      {editing ? (
        <Panel className="p-6">
          <TradeForm
            trade={trade}
            strategies={strategies}
            currency={currency}
            submitting={submitting}
            onCancel={() => setEditing(false)}
            onSubmit={async (data) => {
              setSubmitting(true);
              try {
                const updated = await updateTrade(profile.id, { ...data, id: trade.id });
                setTrade(updated);
                setEditing(false);
              } finally {
                setSubmitting(false);
              }
            }}
          />
        </Panel>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel className="lg:col-span-2 p-5">
            <h3 className="text-xs uppercase tracking-wider text-[#8A93A6] font-medium mb-4">
              Execution
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-4">
              <Detail label="Entry price" value={fmtPrice(trade.entry_price, 4)} mono />
              <Detail label="Exit price" value={trade.exit_price ? fmtPrice(trade.exit_price, 4) : "—"} mono />
              <Detail label="Quantity" value={fmtNum(trade.quantity, 4)} mono />
              <Detail label="Stop loss" value={trade.stop_loss ? fmtPrice(trade.stop_loss, 4) : "—"} mono />
              <Detail label="Take profit" value={trade.take_profit ? fmtPrice(trade.take_profit, 4) : "—"} mono />
              <Detail label="Commission" value={fmtMoney(trade.commission, currency)} mono />
              <Detail label="Opened" value={format(new Date(trade.open_time), "MMM d, yyyy HH:mm")} mono />
              <Detail
                label="Closed"
                value={trade.close_time ? format(new Date(trade.close_time), "MMM d, yyyy HH:mm") : "—"}
                mono
              />
              <Detail label="Session" value={trade.session ? SESSION_LABEL[trade.session] : "—"} />
              <Detail label="Strategy" value={stratName ?? "(None)"} />
            </div>

            {trade.notes && (
              <>
                <h3 className="text-xs uppercase tracking-wider text-[#8A93A6] font-medium mt-6 mb-2">Notes</h3>
                <p className="text-sm text-[#E5E7EB] whitespace-pre-wrap leading-relaxed">{trade.notes}</p>
              </>
            )}
          </Panel>

          <div className="space-y-3">
            <Panel className="p-5">
              <div className="text-[11px] uppercase tracking-wider text-[#8A93A6] font-medium">Realized P&amp;L</div>
              <div
                className={
                  "font-mono text-3xl font-semibold mt-2 " +
                  (pnl === null ? "text-[#5B6577]" : pnl > 0 ? "text-[#22C55E]" : pnl < 0 ? "text-[#EF4444]" : "text-[#E5E7EB]")
                }
              >
                {pnl === null ? "—" : fmtMoney(pnl, currency, { showSign: true })}
              </div>
              {trade.r_multiple && (
                <div className="mt-2 text-sm">
                  <span className="text-[#8A93A6]">R-multiple: </span>
                  <span
                    className={
                      "font-mono font-semibold " +
                      (Number(trade.r_multiple) > 0 ? "text-[#22C55E]" : "text-[#EF4444]")
                    }
                  >
                    {fmtNum(trade.r_multiple, 2, { showSign: true })}R
                  </span>
                </div>
              )}
            </Panel>
            <Panel className="p-5 text-xs text-[#5B6577] space-y-1">
              <div>
                Created <span className="text-[#8A93A6]">{format(new Date(trade.created_at), "MMM d, HH:mm")}</span>
              </div>
              <div>
                Updated <span className="text-[#8A93A6]">{format(new Date(trade.updated_at), "MMM d, HH:mm")}</span>
              </div>
            </Panel>
          </div>
        </div>
      )}
    </div>
  );
}

function Detail({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-wider text-[#5B6577] font-medium">{label}</div>
      <div className={"mt-1 text-sm text-[#E5E7EB] " + (mono ? "font-mono" : "")}>{value}</div>
    </div>
  );
}

export function TradesRouter() {
  const { path } = useRouter();
  if (path === "/trades" || path === "/trades/") return <TradesIndex />;
  if (path === "/trades/new") return <TradeNew />;
  const m = matchRoute("/trades/:id", path);
  if (m) return <TradeDetail tradeId={m.id} />;
  return <TradesIndex />;
}
