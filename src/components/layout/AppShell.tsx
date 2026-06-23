import type { ReactNode } from "react";
import { Link, useRouter } from "../../lib/router";
import { useAuth } from "../../lib/auth-context";
import { cn } from "../../utils/cn";

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: DashboardIcon },
  { to: "/trades", label: "Trades", icon: TradesIcon },
  { to: "/strategies", label: "Strategies", icon: StrategiesIcon },
  { to: "/settings", label: "Settings", icon: SettingsIcon },
];

export function AppShell({ children }: { children: ReactNode }) {
  const { path, navigate } = useRouter();
  const { profile, signOut } = useAuth();

  return (
    <div className="min-h-screen flex bg-[#0B0E13]">
      {/* Sidebar */}
      <aside className="hidden md:flex w-60 shrink-0 flex-col border-r border-[#1E2530] bg-[#0E1218]">
        <div className="h-14 px-4 flex items-center gap-2 border-b border-[#1E2530]">
          <Logo />
          <span className="text-sm font-semibold tracking-tight text-[#E5E7EB]">Edge</span>
          <span className="text-[10px] uppercase font-medium text-[#5B6577] ml-1">Journal</span>
        </div>
        <nav className="flex-1 p-2 space-y-0.5">
          {NAV.map((item) => {
            const active = path === item.to || (item.to === "/trades" && path.startsWith("/trades"));
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition-colors",
                  active
                    ? "bg-[#161B24] text-[#E5E7EB] font-medium"
                    : "text-[#8A93A6] hover:text-[#E5E7EB] hover:bg-[#11151C]"
                )}
              >
                <Icon active={active} />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t border-[#1E2530]">
          <div className="rounded-md bg-[#11151C] border border-[#1E2530] px-3 py-2.5">
            <div className="text-xs font-medium text-[#E5E7EB] truncate">
              {profile?.display_name}
            </div>
            <div className="text-[11px] text-[#5B6577] truncate">{profile?.email}</div>
            <button
              onClick={() => {
                signOut();
                navigate("/");
              }}
              className="mt-2 w-full text-left text-[11px] text-[#8A93A6] hover:text-[#EF4444] transition-colors"
            >
              Sign out →
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="md:hidden h-14 px-4 flex items-center justify-between border-b border-[#1E2530] bg-[#0E1218]">
          <Link to="/dashboard" className="flex items-center gap-2">
            <Logo />
            <span className="text-sm font-semibold text-[#E5E7EB]">Edge</span>
          </Link>
          <button
            onClick={() => {
              signOut();
              navigate("/");
            }}
            className="text-xs text-[#8A93A6]"
          >
            Sign out
          </button>
        </header>
        <div className="md:hidden border-b border-[#1E2530] bg-[#0E1218] overflow-x-auto">
          <div className="flex">
            {NAV.map((item) => {
              const active = path === item.to || (item.to === "/trades" && path.startsWith("/trades"));
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    "px-4 py-2.5 text-sm whitespace-nowrap border-b-2",
                    active
                      ? "border-[#22C55E] text-[#E5E7EB] font-medium"
                      : "border-transparent text-[#8A93A6]"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>

        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </div>
  );
}

function Logo() {
  return (
    <div className="h-7 w-7 rounded-md bg-gradient-to-br from-[#22C55E] to-[#16A34A] flex items-center justify-center shadow-[0_1px_0_rgba(255,255,255,0.15)_inset]">
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
        <path d="M2 11L6 6L9 9L14 3" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M10 3H14V7" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

function DashboardIcon({ active }: { active?: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className={active ? "text-[#22C55E]" : ""}>
      <path d="M2 13V8M6 13V4M10 13V9M14 13V6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
function TradesIcon({ active }: { active?: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className={active ? "text-[#22C55E]" : ""}>
      <path d="M2 3H14M2 8H14M2 13H10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
function StrategiesIcon({ active }: { active?: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className={active ? "text-[#22C55E]" : ""}>
      <path d="M4 2V14M12 2V14M2 5H7M9 11H14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
function SettingsIcon({ active }: { active?: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className={active ? "text-[#22C55E]" : ""}>
      <circle cx="8" cy="8" r="2.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 1V3M8 13V15M15 8H13M3 8H1M12.95 3.05L11.54 4.46M4.46 11.54L3.05 12.95M12.95 12.95L11.54 11.54M4.46 4.46L3.05 3.05" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-6">
      <div>
        <h1 className="text-xl font-semibold text-[#E5E7EB] tracking-tight">{title}</h1>
        {subtitle && <p className="text-sm text-[#8A93A6] mt-0.5">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}
