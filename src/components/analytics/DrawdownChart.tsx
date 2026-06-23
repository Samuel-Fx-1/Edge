import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from "recharts";
import { format } from "date-fns";
import { fmtMoney } from "../../lib/money";

export function DrawdownChart({
  data,
  currency = "USD",
}: {
  data: { t: string; dd: number }[];
  currency?: string;
}) {
  if (data.length === 0) {
    return (
      <div className="h-[200px] flex items-center justify-center text-sm text-[#5B6577]">
        No drawdown data yet.
      </div>
    );
  }
  return (
    <div className="h-[200px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 16, bottom: 0, left: 8 }}>
          <defs>
            <linearGradient id="ddGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#EF4444" stopOpacity={0} />
              <stop offset="100%" stopColor="#EF4444" stopOpacity={0.35} />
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
            formatter={(v: any) => [fmtMoney(v, currency), "Drawdown"]}
          />
          <Area type="monotone" dataKey="dd" stroke="#EF4444" strokeWidth={1.5} fill="url(#ddGrad)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
