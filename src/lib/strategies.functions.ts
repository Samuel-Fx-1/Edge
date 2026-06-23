import { loadStrategies, saveStrategies, uid, loadTrades, saveTrades } from "./storage";
import type { Strategy } from "./types";

export async function listStrategies(userId: string): Promise<Strategy[]> {
  return loadStrategies(userId).sort((a, b) => a.name.localeCompare(b.name));
}

export async function upsertStrategy(
  userId: string,
  input: { id?: string; name: string; description?: string }
): Promise<Strategy> {
  const name = input.name.trim();
  if (!name) throw new Error("Name is required");
  const all = loadStrategies(userId);
  if (input.id) {
    const idx = all.findIndex((s) => s.id === input.id);
    if (idx === -1) throw new Error("Strategy not found");
    // unique constraint check
    if (all.some((s) => s.id !== input.id && s.name.toLowerCase() === name.toLowerCase())) {
      throw new Error("A strategy with that name already exists");
    }
    all[idx] = { ...all[idx], name, description: input.description ?? "" };
    saveStrategies(userId, all);
    return all[idx];
  } else {
    if (all.some((s) => s.name.toLowerCase() === name.toLowerCase())) {
      throw new Error("A strategy with that name already exists");
    }
    const s: Strategy = {
      id: uid(),
      user_id: userId,
      name,
      description: input.description ?? "",
      created_at: new Date().toISOString(),
    };
    all.push(s);
    saveStrategies(userId, all);
    return s;
  }
}

export async function deleteStrategy(userId: string, id: string): Promise<void> {
  const all = loadStrategies(userId);
  saveStrategies(userId, all.filter((s) => s.id !== id));
  // unlink from trades
  const trades = loadTrades(userId);
  let changed = false;
  for (const t of trades) {
    if (t.strategy_id === id) {
      t.strategy_id = null;
      changed = true;
    }
  }
  if (changed) saveTrades(userId, trades);
}
