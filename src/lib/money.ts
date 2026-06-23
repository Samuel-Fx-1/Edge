import Decimal from "decimal.js";

Decimal.set({ precision: 30 });

export const D = (v: string | number | null | undefined): Decimal => {
  if (v === null || v === undefined || v === "") return new Decimal(0);
  return new Decimal(v);
};

export const toStr = (d: Decimal): string => d.toString();

export const fmtMoney = (
  v: string | number | Decimal | null | undefined,
  currency = "USD",
  opts: { showSign?: boolean; decimals?: number } = {}
): string => {
  if (v === null || v === undefined) return "—";
  const d = v instanceof Decimal ? v : D(v as any);
  const decimals = opts.decimals ?? 2;
  const num = d.toNumber();
  const sign = opts.showSign && num > 0 ? "+" : "";
  const formatted = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(Math.abs(num));
  return num < 0 ? `-${formatted}` : `${sign}${formatted}`;
};

export const fmtNum = (
  v: string | number | Decimal | null | undefined,
  decimals = 2,
  opts: { showSign?: boolean } = {}
): string => {
  if (v === null || v === undefined) return "—";
  const d = v instanceof Decimal ? v : D(v as any);
  const num = d.toNumber();
  if (!isFinite(num)) return "∞";
  const sign = opts.showSign && num > 0 ? "+" : "";
  return `${sign}${num.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
};

export const fmtPct = (
  v: number | null | undefined,
  decimals = 1
): string => {
  if (v === null || v === undefined || !isFinite(v)) return "—";
  return `${v.toFixed(decimals)}%`;
};

export const fmtPrice = (
  v: string | number | Decimal | null | undefined,
  decimals = 2
): string => {
  if (v === null || v === undefined) return "—";
  return fmtNum(v, decimals);
};
