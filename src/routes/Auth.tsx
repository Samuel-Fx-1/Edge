import { useEffect, useState } from "react";
import { useRouter, Link } from "../lib/router";
import { useAuth } from "../lib/auth-context";
import { Button, Field, Input } from "../components/ui/primitives";

export function Auth() {
  const { signIn, signUp, profile } = useAuth();
  const { navigate, path } = useRouter();
  const initialMode = path.includes("signup") || (typeof window !== "undefined" && window.location.hash.includes("signup")) ? "signup" : "signin";
  const [mode, setMode] = useState<"signin" | "signup">(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (profile) navigate("/dashboard");
  }, [profile, navigate]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      if (mode === "signup") {
        await signUp(email, password, displayName);
      } else {
        await signIn(email, password);
      }
      navigate("/dashboard");
    } catch (err: any) {
      setError(err?.message ?? "Authentication failed");
    } finally {
      setBusy(false);
    }
  }

  async function tryDemo() {
    setBusy(true);
    setError(null);
    try {
      try {
        await signIn("demo@edge.app", "demo123");
      } catch {
        await signUp("demo@edge.app", "demo123", "Demo Trader");
      }
      navigate("/dashboard");
    } catch (err: any) {
      setError(err?.message ?? "Couldn't start demo");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0B0E13] px-4">
      <div className="w-full max-w-md">
        <Link to="/" className="flex items-center gap-2 mb-8 justify-center">
          <div className="h-8 w-8 rounded-md bg-gradient-to-br from-[#22C55E] to-[#16A34A] flex items-center justify-center">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M2 11L6 6L9 9L14 3" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M10 3H14V7" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <span className="font-semibold tracking-tight text-[#E5E7EB]">Edge</span>
        </Link>

        <div className="rounded-lg bg-[#11151C] border border-[#1E2530] p-6">
          <div className="flex gap-1 p-1 rounded-md bg-[#0B0E13] border border-[#1E2530] mb-5">
            {(["signin", "signup"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={
                  "flex-1 h-8 text-xs font-medium rounded transition-colors " +
                  (mode === m ? "bg-[#1A2030] text-[#E5E7EB]" : "text-[#8A93A6] hover:text-[#E5E7EB]")
                }
              >
                {m === "signin" ? "Sign in" : "Create account"}
              </button>
            ))}
          </div>

          <h1 className="text-lg font-semibold text-[#E5E7EB]">
            {mode === "signin" ? "Welcome back" : "Create your account"}
          </h1>
          <p className="text-sm text-[#8A93A6] mt-1">
            {mode === "signin"
              ? "Sign in to access your trading journal."
              : "Start tracking your edge in seconds."}
          </p>

          <form onSubmit={submit} className="mt-5 space-y-4">
            {mode === "signup" && (
              <Field label="Display name" htmlFor="name">
                <Input
                  id="name"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Your name"
                  autoComplete="name"
                />
              </Field>
            )}
            <Field label="Email" htmlFor="email">
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                autoComplete="email"
              />
            </Field>
            <Field label="Password" htmlFor="password" hint="(min 6 chars)">
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                minLength={6}
                autoComplete={mode === "signin" ? "current-password" : "new-password"}
              />
            </Field>

            {error && (
              <div className="rounded-md border border-[#EF4444]/40 bg-[#EF4444]/10 px-3 py-2 text-sm text-[#EF4444]">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full !h-10" disabled={busy}>
              {busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
            </Button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="flex-1 h-px bg-[#1E2530]" />
            <span className="text-[11px] uppercase tracking-wider text-[#5B6577]">or</span>
            <div className="flex-1 h-px bg-[#1E2530]" />
          </div>

          <Button variant="outline" className="w-full !h-10" onClick={tryDemo} disabled={busy} type="button">
            Try the demo account
          </Button>
        </div>

        <p className="text-center text-[11px] text-[#5B6577] mt-4">
          Phase 1 stores data in your browser. Supabase wiring lands in Phase 2.
        </p>
      </div>
    </div>
  );
}
