import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Profile } from "./types";
import {
  getCurrentUserId,
  getProfile,
  saveProfile,
  signIn as _signIn,
  signOut as _signOut,
  signUp as _signUp,
} from "./storage";

interface AuthCtx {
  profile: Profile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName: string) => Promise<void>;
  signOut: () => void;
  updateProfile: (patch: Partial<Profile>) => void;
}

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const id = getCurrentUserId();
    if (id) setProfile(getProfile(id));
    setLoading(false);
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const p = await _signIn(email, password);
    setProfile(p);
  }, []);

  const signUp = useCallback(async (email: string, password: string, displayName: string) => {
    const p = await _signUp(email, password, displayName);
    setProfile(p);
  }, []);

  const signOut = useCallback(() => {
    _signOut();
    setProfile(null);
  }, []);

  const updateProfile = useCallback((patch: Partial<Profile>) => {
    setProfile((prev) => {
      if (!prev) return prev;
      const next = { ...prev, ...patch };
      saveProfile(next);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ profile, loading, signIn, signUp, signOut, updateProfile }),
    [profile, loading, signIn, signUp, signOut, updateProfile]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
