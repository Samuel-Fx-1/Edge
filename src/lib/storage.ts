// localStorage-backed persistence. Designed to mirror the Supabase row shapes
// so it can be swapped with real server functions in Phase 2.

import type { Profile, Strategy, Trade } from "./types";

const K = {
  users: "edge.users",          // { [email]: { id, password, profile } }
  session: "edge.session",      // current user_id
  trades: (uid: string) => `edge.trades.${uid}`,
  strategies: (uid: string) => `edge.strategies.${uid}`,
  profile: (uid: string) => `edge.profile.${uid}`,
};

interface UserRecord {
  id: string;
  email: string;
  password: string; // demo only — never do this in production
  profile: Profile;
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

export function uid(): string {
  // RFC-4122-ish; good enough for client IDs
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return "id-" + Math.random().toString(36).slice(2) + Date.now().toString(36);
}

// ---------- Auth ----------

export function getUsers(): Record<string, UserRecord> {
  return read(K.users, {} as Record<string, UserRecord>);
}

export function setUsers(u: Record<string, UserRecord>) {
  write(K.users, u);
}

export function getCurrentUserId(): string | null {
  return read<string | null>(K.session, null);
}

export function setCurrentUserId(id: string | null) {
  if (id === null) localStorage.removeItem(K.session);
  else write(K.session, id);
}

export function getProfile(userId: string): Profile | null {
  return read<Profile | null>(K.profile(userId), null);
}

export function saveProfile(p: Profile) {
  write(K.profile(p.id), p);
  // also keep users[email].profile in sync
  const users = getUsers();
  if (users[p.email]) {
    users[p.email].profile = p;
    setUsers(users);
  }
}

export async function signUp(email: string, password: string, displayName: string): Promise<Profile> {
  await new Promise((r) => setTimeout(r, 200));
  const users = getUsers();
  const key = email.toLowerCase().trim();
  if (users[key]) throw new Error("An account with this email already exists.");
  if (password.length < 6) throw new Error("Password must be at least 6 characters.");
  const id = uid();
  const profile: Profile = {
    id,
    email: key,
    display_name: displayName || key.split("@")[0],
    base_currency: "USD",
    created_at: new Date().toISOString(),
  };
  users[key] = { id, email: key, password, profile };
  setUsers(users);
  saveProfile(profile);
  setCurrentUserId(id);
  return profile;
}

export async function signIn(email: string, password: string): Promise<Profile> {
  await new Promise((r) => setTimeout(r, 200));
  const users = getUsers();
  const key = email.toLowerCase().trim();
  const u = users[key];
  if (!u || u.password !== password) throw new Error("Invalid email or password.");
  setCurrentUserId(u.id);
  return u.profile;
}

export function signOut() {
  setCurrentUserId(null);
}

// ---------- Trades ----------

export function loadTrades(userId: string): Trade[] {
  return read<Trade[]>(K.trades(userId), []);
}

export function saveTrades(userId: string, trades: Trade[]) {
  write(K.trades(userId), trades);
}

// ---------- Strategies ----------

export function loadStrategies(userId: string): Strategy[] {
  return read<Strategy[]>(K.strategies(userId), []);
}

export function saveStrategies(userId: string, strategies: Strategy[]) {
  write(K.strategies(userId), strategies);
}
