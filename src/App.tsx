import { useEffect } from "react";
import { AuthProvider, useAuth } from "./lib/auth-context";
import { RouterProvider, useRouter, matchRoute } from "./lib/router";
import { Landing } from "./routes/Landing";
import { Auth } from "./routes/Auth";
import { Dashboard } from "./routes/Dashboard";
import { TradesIndex, TradeNew, TradeDetail } from "./routes/Trades";
import { Strategies } from "./routes/Strategies";
import { Settings } from "./routes/Settings";
import { AppShell } from "./components/layout/AppShell";
import { ensureSeed } from "./lib/seed";

function AuthedRoutes() {
  const { path } = useRouter();

  // Seed demo account once
  const { profile } = useAuth();
  useEffect(() => {
    if (profile?.email === "demo@edge.app") ensureSeed(profile.id);
  }, [profile]);

  if (path === "/dashboard") return <Dashboard />;
  if (path === "/trades" || path === "/trades/") return <TradesIndex />;
  if (path === "/trades/new") return <TradeNew />;
  const m = matchRoute("/trades/:id", path);
  if (m) return <TradeDetail tradeId={m.id} />;
  if (path === "/strategies") return <Strategies />;
  if (path === "/settings") return <Settings />;
  return <Dashboard />;
}

function Routes() {
  const { profile, loading } = useAuth();
  const { path, navigate } = useRouter();

  // Redirect logic
  useEffect(() => {
    if (loading) return;
    const isAuthed = !!profile;
    const isAuthedPath =
      path.startsWith("/dashboard") ||
      path.startsWith("/trades") ||
      path.startsWith("/strategies") ||
      path.startsWith("/settings");
    const isPublicPath = path === "/" || path === "" || path.startsWith("/auth");
    if (!isAuthed && isAuthedPath) navigate("/auth");
    if (isAuthed && (path === "/" || path === "")) navigate("/dashboard");
    if (isAuthed && path.startsWith("/auth")) navigate("/dashboard");
    void isPublicPath;
  }, [profile, loading, path, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0B0E13] text-sm text-[#5B6577]">
        Loading…
      </div>
    );
  }

  // Public routes
  if (!profile) {
    if (path.startsWith("/auth")) return <Auth />;
    return <Landing />;
  }

  // Authed shell
  return (
    <AppShell>
      <AuthedRoutes />
    </AppShell>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <AuthProvider>
        <Routes />
      </AuthProvider>
    </RouterProvider>
  );
}
