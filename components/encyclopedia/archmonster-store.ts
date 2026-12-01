'use client';
// Archmonsters captured by the active character, in this browser (localStorage), like the atelier list.
// shortcut: not synced to the account (character `done` only accepts graph node ids); move it there if players ask.
import { useCallback, useSyncExternalStore } from 'react';

const EMPTY: number[] = [];
const PREFIX = 'atlas:archimonstres:';
const listeners = new Set<() => void>();
const cache = new Map<string, number[]>();

function read(charId: string): number[] {
  const hit = cache.get(charId);
  if (hit) return hit;
  let ids = EMPTY;
  try {
    const raw = JSON.parse(localStorage.getItem(PREFIX + charId) ?? 'null');
    if (Array.isArray(raw)) ids = [...new Set(raw.filter((v) => Number.isInteger(v) && v > 0))].slice(0, 2000);
  } catch { /* storage blocked or corrupt: start empty */ }
  cache.set(charId, ids);
  return ids;
}
const subscribe = (l: () => void) => {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => { if (e.key?.startsWith(PREFIX)) { cache.clear(); l(); } };
  addEventListener('storage', onStorage);
  return () => { listeners.delete(l); removeEventListener('storage', onStorage); };
};

export function useCaptured(charId: string) {
  const ids = useSyncExternalStore(subscribe, () => read(charId), () => EMPTY);
  const toggle = useCallback((id: number) => {
    const cur = read(charId);
    const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
    cache.set(charId, next);
    try { localStorage.setItem(PREFIX + charId, JSON.stringify(next)); } catch { /* private mode: kept for this page only */ }
    listeners.forEach((l) => l());
  }, [charId]);
  return { ids, toggle };
}
