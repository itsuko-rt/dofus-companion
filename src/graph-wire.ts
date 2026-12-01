// The game graph as the browser downloads it (/api/graph/compact): the same GraphData without repeated keys and
// derivable ids, 23 % fewer bytes gzipped (134 → 103 KB) and 55 % less JSON to parse. /api/graph keeps the plain
// form for the companion and scripts.
import type { GEdge, NodeInput } from './graph.ts';
import type { GraphData } from './load.ts';

type Kind = 'quest' | 'achievement' | 'dungeon';
const PREFIX: Record<Kind, string> = { quest: 'quest', achievement: 'ach', dungeon: 'dungeon' };
/** refId, label, criterion, level, category, points, start: trailing nulls dropped */
type Row = [number, string, string, (number | null)?, (number | null)?, (number | null)?, (string | null)?];

export interface WireGraph extends Omit<GraphData, 'nodes' | 'extraEdges'> {
  /** per kind, in the order of GraphData.nodes (which lists quests, then achievements, then dungeons) */
  nodes: Record<Kind, Row[]>;
  extraEdges: [string, string, GEdge['kind']][];
}

export function packGraph(d: GraphData): WireGraph {
  const nodes: Record<Kind, Row[]> = { quest: [], achievement: [], dungeon: [] };
  let last = -1;
  for (const n of d.nodes) {
    const k = n.kind as Kind;
    const order = Object.keys(PREFIX).indexOf(k);
    // the id is rebuilt from kind and refId, and the order from the kind groups: refuse anything that would not survive
    if (order < 0 || n.id !== `${PREFIX[k]}:${n.refId}` || order < last) throw new Error(`graph node ${n.id} cannot be packed`);
    last = order;
    const row: Row = [n.refId, n.label, n.criterion, n.level ?? null, n.category ?? null, n.points ?? null, n.start ?? null];
    while (row.length > 3 && row[row.length - 1] == null) row.pop();
    nodes[k].push(row);
  }
  return { ...d, nodes, extraEdges: d.extraEdges.map((e) => [e.from, e.to, e.kind]) };
}

export function unpackGraph(w: WireGraph): GraphData {
  const nodes: NodeInput[] = [];
  for (const k of Object.keys(PREFIX) as Kind[]) {
    for (const [refId, label, criterion, level = null, category = null, points = null, start] of w.nodes[k]) {
      nodes.push({ id: `${PREFIX[k]}:${refId}`, kind: k, refId, label, criterion, points, level, category, ...(start ? { start } : {}) });
    }
  }
  return { ...w, nodes, extraEdges: w.extraEdges.map(([from, to, kind]) => ({ from, to, kind })) };
}
