import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from "recharts";
import { format } from "date-fns";
import { fmtMoney } from "../../lib/money";

export function EquityCurveChart({
  data,
  currency = "USD",
}: {
  data: { t: string; equity: number }[];
  currency?: string;
}) {
  if (data.length === 0) {
    return (
      <div className="h-[280px] flex items-center justify-center text-sm text-[#5B6577]">
        No closed trades to chart yet.
      </div>
    );
  }
  const chartData = data.map((d, i) => ({ idx: i, t: d.t, equity: d.equity }));
  return (
    <div className="h-[280px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 10, right: 16, bottom: 0, left: 8 }}>
          <defs>
            <linearGradient id="equityGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22C55E" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#22C55E" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#1E2530" vertical={false} />
          <XAxis
            dataKey="t"
            tickFormatter={(v) => format(new Date(v), "MMM d")}
            stroke="#1E2530"
            tickLine={false}
            minTickGap={48}
          />
          <YAxis
            stroke="#1E2530"
            tickLine={false}
            tickFormatter={(v) => fmtMoney(v, currency, { decimals: 0 })}
            width={70}
          />
          <Tooltip
            contentStyle={{
              background: "#0B0E13",
              border: "1px solid #1E2530",
              borderRadius: 6,
              fontSize: 12,
              color: "#E5E7EB",
            }}
            labelFormatter={(v) => format(new Date(v as string), "PPpp")}
            formatter={(v: any) => [fmtMoney(v, currency), "Equity"]}
          />
          <Area type="monotone" dataKey="equity" stroke="#22C55E" strokeWidth={2} fill="url(#equityGrad)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
