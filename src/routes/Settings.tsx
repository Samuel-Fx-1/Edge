import { useState } from "react";
import { useAuth } from "../lib/auth-context";
import { PageHeader } from "../components/layout/AppShell";
import { Button, Field, Input, Panel, Select } from "../components/ui/primitives";
import { loadTrades, loadStrategies } from "../lib/storage";

const CURRENCIES = ["USD", "EUR", "GBP", "JPY", "AUD", "CAD", "CHF", "CNY", "HKD", "NZD"];

export function Settings() {
  const { profile, updateProfile } = useAuth();
  const [name, setName] = useState(profile?.display_name ?? "");
  const [currency, setCurrency] = useState(profile?.base_currency ?? "USD");
  const [saved, setSaved] = useState(false);

  if (!profile) return null;

  function save(e: React.FormEvent) {
    e.preventDefault();
    updateProfile({ display_name: name, base_currency: currency });
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  }

  function exportData() {
    const data = {
      profile,
      trades: loadTrades(profile!.id),
      strategies: loadStrategies(profile!.id),
      exported_at: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `edge-journal-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="px-4 lg:px-8 py-6 max-w-3xl mx-auto">
      <PageHeader title="Settings" subtitle="Profile and account preferences." />

      <div className="space-y-4">
        <Panel className="p-6">
          <h3 className="text-sm font-semibold text-[#E5E7EB] mb-4">Profile</h3>
          <form onSubmit={save} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Display name" htmlFor="name">
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
              </Field>
              <Field label="Email" htmlFor="email">
                <Input id="email" value={profile.email} disabled className="opacity-60" />
              </Field>
            </div>
            <Field label="Base currency" htmlFor="currency" hint="(used for all P&L formatting)">
              <Select id="currency" value={currency} onChange={(e) => setCurrency(e.target.value)}>
                {CURRENCIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </Field>
            <div className="flex items-center gap-3 pt-2">
              <Button type="submit">Save changes</Button>
              {saved && <span className="text-xs text-[#22C55E]">Saved.</span>}
            </div>
          </form>
        </Panel>

        <Panel className="p-6">
          <h3 className="text-sm font-semibold text-[#E5E7EB] mb-1">Data</h3>
          <p className="text-sm text-[#8A93A6] mb-4">
            Phase 1 stores your data in this browser. Export a JSON backup any time.
          </p>
          <Button variant="outline" onClick={exportData}>
            Export all data (JSON)
          </Button>
        </Panel>

        <Panel className="p-6">
          <h3 className="text-sm font-semibold text-[#E5E7EB] mb-1">Phase roadmap</h3>
          <ul className="text-sm text-[#8A93A6] space-y-1.5 mt-3">
            <li>✓ Phase 1 — Journal, KPIs, equity, drawdown, breakdowns (you are here)</li>
            <li>○ Phase 2 — Supabase auth + RLS + cloud sync</li>
            <li>○ Module 2 — Charts (Binance WS + Lightweight Charts)</li>
            <li>○ Module 3 — Economic calendar</li>
            <li>○ CSV / MT4 / MT5 import</li>
          </ul>
        </Panel>
      </div>
    </div>
  );
}
