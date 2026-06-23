import { Link } from "../lib/router";
import { Button } from "../components/ui/primitives";

export function Landing() {
  return (
    <div className="min-h-screen bg-[#0B0E13] flex flex-col">
      <header className="px-6 lg:px-10 h-16 flex items-center justify-between border-b border-[#1E2530]">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-md bg-gradient-to-br from-[#22C55E] to-[#16A34A] flex items-center justify-center">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M2 11L6 6L9 9L14 3" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M10 3H14V7" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <span className="font-semibold tracking-tight text-[#E5E7EB]">Edge</span>
          <span className="text-[10px] uppercase tracking-wider text-[#5B6577] font-medium">Journal</span>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/auth"
            className="text-sm text-[#8A93A6] hover:text-[#E5E7EB] px-3 py-2 transition-colors"
          >
            Sign in
          </Link>
          <Link to="/auth?mode=signup">
            <Button>Get started</Button>
          </Link>
        </div>
      </header>

      <main className="flex-1">
        <section className="max-w-6xl mx-auto px-6 lg:px-10 pt-20 pb-24">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#1E2530] bg-[#11151C] text-[11px] text-[#8A93A6] mb-6">
              <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E] animate-pulse" />
              Phase 1 — Journal &amp; Analytics
            </div>
            <h1 className="text-5xl lg:text-6xl font-semibold tracking-tight text-[#E5E7EB] leading-[1.05]">
              The trading journal
              <br />
              <span className="text-[#22C55E]">built for edge.</span>
            </h1>
            <p className="mt-6 text-lg text-[#8A93A6] max-w-2xl leading-relaxed">
              Log every trade. Surface what works. Cut what doesn't. Edge tracks your equity
              curve, drawdown, win rate, expectancy and per-session performance with the
              precision of a professional desk — no spreadsheets, no noise.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <Link to="/auth?mode=signup">
                <Button size="md" className="!h-11 !px-6 text-base">
                  Start journaling — free
                </Button>
              </Link>
              <Link to="/auth">
                <Button variant="outline" className="!h-11 !px-6 text-base">
                  I have an account
                </Button>
              </Link>
            </div>
            <p className="mt-4 text-xs text-[#5B6577]">
              No credit card. Your data stays on this device in Phase 1.
            </p>
          </div>

          {/* Stat preview */}
          <div className="mt-16 grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { label: "Total P&L", value: "+$12,847.30", tone: "up" },
              { label: "Win rate", value: "58.4%" },
              { label: "Profit factor", value: "1.92" },
              { label: "Max DD", value: "-$1,210.00", tone: "down" },
            ].map((s) => (
              <div key={s.label} className="rounded-lg border border-[#1E2530] bg-[#11151C] p-4">
                <div className="text-[11px] uppercase tracking-wider text-[#8A93A6]">{s.label}</div>
                <div
                  className={
                    "mt-2 font-mono text-2xl font-semibold " +
                    (s.tone === "up" ? "text-[#22C55E]" : s.tone === "down" ? "text-[#EF4444]" : "text-[#E5E7EB]")
                  }
                >
                  {s.value}
                </div>
                <div className="mt-1 text-[11px] text-[#5B6577]">142 trades</div>
              </div>
            ))}
          </div>

          {/* Features */}
          <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                title: "Decimal-precise math",
                body: "All P&L, R-multiples and aggregates computed with arbitrary-precision Decimal — no floating point drift.",
              },
              {
                title: "Session-aware",
                body: "Trades auto-bucketed into London / NY / Tokyo / Sydney by UTC entry hour. See where your edge actually lives.",
              },
              {
                title: "Equity & drawdown",
                body: "Peak-to-trough drawdown, daily-return Sharpe, profit factor, expectancy — the metrics that matter.",
              },
            ].map((f) => (
              <div key={f.title} className="rounded-lg border border-[#1E2530] bg-[#11151C] p-5">
                <div className="h-8 w-8 rounded-md bg-[#22C55E]/10 border border-[#22C55E]/20 flex items-center justify-center mb-3">
                  <div className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" />
                </div>
                <h3 className="text-sm font-semibold text-[#E5E7EB]">{f.title}</h3>
                <p className="mt-1.5 text-sm text-[#8A93A6] leading-relaxed">{f.body}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-[#1E2530] px-6 lg:px-10 py-6 text-xs text-[#5B6577] flex justify-between">
        <span>Edge Journal · Phase 1</span>
        <span>Module 2 (Charts) &amp; 3 (Calendar) coming soon</span>
      </footer>
    </div>
  );
}
