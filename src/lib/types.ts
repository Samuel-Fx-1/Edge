export type Side = "long" | "short";
export type Session = "london" | "newyork" | "tokyo" | "sydney" | "other";
export type Status = "open" | "closed";

export interface Profile {
  id: string;
  email: string;
  display_name: string;
  base_currency: string;
  created_at: string;
}

export interface Strategy {
  id: string;
  user_id: string;
  name: string;
  description: string;
  created_at: string;
}

export interface Trade {
  id: string;
  user_id: string;
  symbol: string;
  side: Side;
  entry_price: string;       // serialized Decimal
  exit_price: string | null;
  quantity: string;
  open_time: string;         // ISO
  close_time: string | null; // ISO
  stop_loss: string | null;
  take_profit: string | null;
  pnl: string | null;
  commission: string;        // default "0"
  r_multiple: string | null;
  strategy_id: string | null;
  session: Session | null;
  notes: string;
  screenshots: string[];
  status: Status;
  broker_ticket_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface TradeFilters {
  symbol?: string;
  side?: Side | "";
  status?: Status | "";
  strategy_id?: string | "";
  session?: Session | "";
  from?: string;  // ISO date
  to?: string;    // ISO date
  search?: string;
}

export interface KpiValue {
  value: number;
  count: number;
}

export interface DashboardData {
  kpis: {
    totalPnl: KpiValue;
    winRate: KpiValue;
    profitFactor: KpiValue;
    avgWin: KpiValue;
    avgLoss: KpiValue;
    maxDrawdown: KpiValue;
    expectancy: KpiValue;
    sharpe: KpiValue;
  };
  equity: { t: string; equity: number }[];
  drawdown: { t: string; dd: number }[];
  breakdowns: {
    bySymbol: BreakdownRow[];
    bySession: BreakdownRow[];
    byDayOfWeek: BreakdownRow[];
    byStrategy: BreakdownRow[];
  };
}

export interface BreakdownRow {
  key: string;
  label: string;
  trades: number;
  wins: number;
  losses: number;
  winRate: number;
  pnl: number;
  avgPnl: number;
  profitFactor: number;
}
