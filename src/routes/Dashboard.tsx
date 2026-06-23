import { useEffect, useState } from "react";
import { useAuth } from "../lib/auth-context";
import { getDashboard } from "../lib/analytics.functions";
import type { DashboardData } from "../lib/types";
import { PageHeader } from "../components/layout/AppShell";
import { KpiCard } from "../components/analytics/KpiCard";
import { EquityCurveChart } from "../components/analytics/EquityCurveChart";
import { DrawdownChart } from "../components/analytics/DrawdownChart";
import { BreakdownTable } from "../components/analytics/BreakdownTable";
import { Button, EmptyState, Panel, Select } from "../components/ui/primitives";
import { fmtMoney, fmtNum, fmtPct } from "../lib/money";
import { Link } from "../lib/router";

type Range = "all" | "30d" | "90d" | "ytd";

function rangeToFrom(r: Range): string | undefined {
  const now = new Date();
  if (r === "30d") return new Date(now.getTime() - 30 * 86400000).toISOString();
  if (r === "90d") return new Date(now.getTime() - 90 * 86400000).toISOString();
  if (r === "ytd") return new Date(now.getFullYear(), 0, 1).toISOString();
  return undefined;
}

export function Dashboard() {
  const { profile } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [range, setRange] = useState<Range>("all");

  useEffect(() => {
    if (!profile) return;
    let alive = true;
    getDashboard(profile.id, { from: rangeToFrom(range) }).then((d) => {
      if (alive) setData(d);
    });
    return () => {
      alive = false;
    };
  }, [profile, range]);

  if (!profile) return null;
  const currency = profile.base_currency;

  return (
    <div className="px-4 lg:px-8 py-6 max-w-[1400px] mx-auto">
      <PageHeader
        title="Dashboard"
        subtitle="Your equity, drawdown and per-bucket performance."
        actions={
          <>
            <Select value={range} onChange={(e) => setRange(e.target.value as Range)} className="!w-auto">
              <option value="all">All time</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="ytd">Year to date</option>
            </Select>
            <Link to="/trades/new">
              <Button>+ New trade</Button>
            </Link>
          </>
        }
      />

      {!data ? (
        <div className="text-sm text-[#5B6577]">Loading…</div>
      ) : data.kpis.totalPnl.count === 0 ? (
        <Panel>
          <EmptyState
            icon={
              <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                <path d="M6 40V14M14 40V8M22 40V20M30 40V12M38 40V26" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            }
            title="No closed trades yet"
            description="Add your first trade to start seeing your equity curve, drawdown and performance breakdowns."
            action={
              <Link to="/trades/new">
                <Button>+ Log your first trade</Button>
              </Link>
            }
          />
        </Panel>
      ) : (
        <>
          {/* KPIs */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-3 mb-6">
            <KpiCard
              label="Total P&L"
              value={fmtMoney(data.kpis.totalPnl.value, currency, { showSign: true })}
              count={data.kpis.totalPnl.count}
              tone={data.kpis.totalPnl.value > 0 ? "up" : data.kpis.totalPnl.value < 0 ? "down" : "neutral"}
            />
            <KpiCard
              label="Win rate"
              value={fmtPct(data.kpis.winRate.value)}
              count={data.kpis.winRate.count}
            />
            <KpiCard
              label="Profit factor"
              value={isFinite(data.kpis.profitFactor.value) ? fmtNum(data.kpis.profitFactor.value, 2) : "∞"}
              count={data.kpis.profitFactor.count}
              hint={data.kpis.profitFactor.value >= 1.5 ? "Healthy" : data.kpis.profitFactor.value >= 1 ? "Marginal" : "Underwater"}
            />
            <KpiCard
              label="Expectancy / trade"
              value={fmtMoney(data.kpis.expectancy.value, currency, { showSign: true })}
              count={data.kpis.expectancy.count}
              tone={data.kpis.expectancy.value > 0 ? "up" : data.kpis.expectancy.value < 0 ? "down" : "neutral"}
            />
            <KpiCard
              label="Avg win"
              value={fmtMoney(data.kpis.avgWin.value, currency, { showSign: true })}
              count={data.kpis.avgWin.count}
              tone="up"
            />
            <KpiCard
              label="Avg loss"
              value={fmtMoney(data.kpis.avgLoss.value, currency, { showSign: true })}
              count={data.kpis.avgLoss.count}
              tone="down"
            />
            <KpiCard
              label="Max drawdown"
              value={fmtMoney(data.kpis.maxDrawdown.value, currency)}
              count={data.kpis.maxDrawdown.count}
              tone="down"
            />
            <KpiCard
              label="Sharpe (daily)"
              value={fmtNum(data.kpis.sharpe.value, 2)}
              count={data.kpis.sharpe.count}
              hint="annualized"
            />
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
            <Panel className="lg:col-span-2 p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-[#E5E7EB]">Equity curve</h3>
                <span className="text-[11px] text-[#5B6577]">Cumulative P&L</span>
              </div>
              <EquityCurveChart data={data.equity} currency={currency} />
            </Panel>
            <Panel className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-[#E5E7EB]">Drawdown</h3>
                <span className="text-[11px] text-[#5B6577]">Peak-to-trough</span>
              </div>
              <DrawdownChart data={data.drawdown} currency={currency} />
            </Panel>
          </div>

          {/* Breakdowns */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <BreakdownTable title="By symbol" rows={data.breakdowns.bySymbol} currency={currency} />
            <BreakdownTable title="By session" rows={data.breakdowns.bySession} currency={currency} />
            <BreakdownTable title="By day of week" rows={data.breakdowns.byDayOfWeek} currency={currency} />
            <BreakdownTable title="By strategy" rows={data.breakdowns.byStrategy} currency={currency} />
          </div>
        </>
      )}
    </div>
  );
}
