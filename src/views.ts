// Subgraphs the quest map shows. The whole graph (~5 000 nodes) is never drawn at once.
import type { GEdge, Graph, Status } from './graph.ts';

export interface View { nodes: Set<string>; edges: GEdge[] }

const DRAWN = new Set(['requires', 'any_of', 'excludes']);
const predIndex = new WeakMap<Graph, Map<string, GEdge[]>>();

/** Incoming drawn edges per node (cached per graph). */
export function preds(g: Graph, id: string): GEdge[] {
  let idx = predIndex.get(g);
  if (!idx) {
    idx = new Map();
    for (const e of g.edges) {
      if (!DRAWN.has(e.kind) || !g.nodes.has(e.from)) continue;
      if (!idx.has(e.to)) idx.set(e.to, []);
      idx.get(e.to)!.push(e);
    }
    predIndex.set(g, idx);
  }
  return idx.get(id) ?? [];
}

function close(g: Graph, nodes: Set<string>): View {
  return { nodes, edges: g.edges.filter((e) => DRAWN.has(e.kind) && nodes.has(e.from) && nodes.has(e.to)) };
}

/** Every prerequisite of `id` (transitively, up to `max` nodes) plus what it directly unlocks. */
export function focusView(g: Graph, id: string, max = 250): View {
  const nodes = new Set([id]);
  const queue = [id];
  while (queue.length && nodes.size < max) {
    for (const e of preds(g, queue.shift()!)) {
      if (e.kind === 'excludes' || nodes.has(e.from)) continue; // exclusions drawn only when both ends are present
      nodes.add(e.from);
      queue.push(e.from);
    }
  }
  for (const d of g.dependents.get(id) ?? []) nodes.add(d);
  // its exclusive alternatives (twin quests, « one or the other »), drawn with their exclusion edge
  for (const e of g.edges) if (e.kind === 'excludes' && g.nodes.has(e.from) && (e.to === id || e.from === id)) nodes.add(e.to === id ? e.from : e.to);
  return close(g, nodes);
}

/** Nodes reachable upstream and downstream of `id` along the given edges (selection highlight). */
export function connected(edges: { from: string; to: string }[], id: string): { up: Set<string>; down: Set<string> } {
  const walk = (next: (e: { from: string; to: string }) => [string, string]) => {
    const seen = new Set<string>();
    const queue = [id];
    while (queue.length) {
      const cur = queue.shift()!;
      for (const e of edges) {
        const [a, b] = next(e);
        if (a === cur && !seen.has(b) && b !== id) { seen.add(b); queue.push(b); }
      }
    }
    return seen;
  };
  return { up: walk((e) => [e.to, e.from]), down: walk((e) => [e.from, e.to]) };
}

/** A « OU » choice crossed on the way: its options and the one that will be marked done. */
export interface WayChoice { gate: string; options: string[]; picked: string }

/**
 * What "complete with its prerequisites" marks done: every required quest or achievement upstream.
 * For a choice ("one of"), an alternative already done is kept; otherwise the player's pick (`picks`, gate → option)
 * or else the first one is taken, never all of them (alternatives are often exclusive in game).
 * `choices` lists the open choices crossed (two options or more), so the player can pick another branch.
 */
export function wayToComplete(g: Graph, id: string, done: ReadonlySet<string>, picks: ReadonlyMap<string, string> = new Map()): { ids: string[]; choices: WayChoice[] } {
  const out = new Set<string>();
  const choices: WayChoice[] = [];
  const visit = (to: string) => {
    for (const e of preds(g, to)) {
      if (e.kind === 'excludes') continue;
      if (e.from.startsWith('gate:')) {
        const alts = [...new Set(preds(g, e.from).filter((a) => a.kind !== 'excludes').map((a) => a.from))];
        if (alts.some((a) => done.has(a) || out.has(a))) continue;
        const pick = picks.get(e.from);
        const picked = pick && alts.includes(pick) ? pick : alts[0];
        if (!picked) continue;
        if (alts.length > 1) choices.push({ gate: e.from, options: alts, picked });
        add(picked);
      } else add(e.from);
    }
  };
  const add = (n: string) => {
    if (done.has(n) || out.has(n) || n === id) return;
    out.add(n);
    visit(n);
  };
  visit(id);
  return { ids: [...out], choices };
}

export function prerequisitesToComplete(g: Graph, id: string, done: ReadonlySet<string>, picks?: ReadonlyMap<string, string>): string[] {
  return wayToComplete(g, id, done, picks).ids;
}

/**
 * On the way to a quest not yet open: the prerequisites (the same ones « Terminer avec ses prérequis » marks)
 * the character can do right now, how many remain in all, and whether a « OU » choice was crossed
 * (then only the picked option, or the first, is counted).
 */
export function nextOnTheWay(g: Graph, id: string, done: ReadonlySet<string>, status: (id: string) => string, picks?: ReadonlyMap<string, string>): { ready: string[]; remaining: number; choice: boolean } {
  const all = prerequisitesToComplete(g, id, done, picks).filter((n) => !n.startsWith('gate:'));
  return {
    ready: all.filter((n) => status(n) === 'available'),
    remaining: all.length,
    choice: [id, ...all].some((n) => preds(g, n).some((e) => e.from.startsWith('gate:'))),
  };
}

export type ListGroup = 'active' | Status;
const LIST_ORDER: ListGroup[] = ['active', 'available', 'unknown', 'locked', 'done'];

/** What a quest shows as its status: « en cours » when the player marked it started and it is not done, else its graph status. */
export const listGroupOf = (status: Status, active: boolean): ListGroup => (status !== 'done' && active ? 'active' : status);

/**
 * The region's quests as a list (the phone's default view): those in progress first, then what can be done now,
 * what must be checked in game, what is locked, what is done; lowest level first inside a group. Gates are left out.
 */
export function questListGroups(g: Graph, ids: Iterable<string>, status: (id: string) => Status, isActive: (id: string) => boolean): { group: ListGroup; ids: string[] }[] {
  const by = new Map<ListGroup, string[]>(LIST_ORDER.map((k) => [k, []]));
  for (const id of ids) {
    if (!id.startsWith('quest:')) continue;
    by.get(listGroupOf(status(id), isActive(id)))!.push(id);
  }
  const level = (id: string) => g.nodes.get(id)?.level ?? 0;
  const name = (id: string) => g.nodes.get(id)?.label ?? id;
  return LIST_ORDER.map((group) => ({ group, ids: by.get(group)!.sort((a, b) => level(a) - level(b) || name(a).localeCompare(name(b), 'fr')) }))
    .filter((x) => x.ids.length);
}

/** Data checks for the dependency graph: references to unknown quests, and prerequisite cycles. */
export function validateGraph(g: Graph): { missing: string[]; cycles: string[][] } {
  // dependents keeps only positive references; edges also carry « not done X » ones
  const missing = [...new Set([...g.dependents.keys(), ...g.edges.map((e) => e.from)])].filter((k) => !g.nodes.has(k)).sort();
  const cycles: string[][] = [];
  const state = new Map<string, 1 | 2>(); // 1 = on the stack, 2 = finished
  const stack: string[] = [];
  const dfs = (n: string) => {
    state.set(n, 1);
    stack.push(n);
    for (const e of preds(g, n)) {
      if (e.kind === 'excludes') continue;
      const s = state.get(e.from);
      if (s === 1) { if (cycles.length < 50) cycles.push(stack.slice(stack.indexOf(e.from))); }
      else if (!s) dfs(e.from);
    }
    stack.pop();
    state.set(n, 2);
  };
  for (const n of g.nodes.keys()) if (!state.has(n)) dfs(n);
  return { missing, cycles };
}
