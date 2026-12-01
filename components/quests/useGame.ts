'use client';
// Game graph for the client: fetched once per page from the static /api/graph/compact, statuses for the active character.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { preload } from 'react-dom';
import { Graph, type Status } from '../../src/graph.ts';
import type { GraphData } from '../../src/load.ts';
import { unpackGraph, type WireGraph } from '../../src/graph-wire.ts';
import { useCharacter } from '../useCharacter';
import { regionSlugMap } from '../../src/regions.ts';
import { setRegionSlugs } from './NextSteps';

let cache: Promise<GraphData> | null = null;
const GRAPH_URL = '/api/graph/compact'; // /api/graph in a smaller form (src/graph-wire.ts)
const fetchGraph = () => (cache ??= fetch(GRAPH_URL).then(async (r) => {
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error ?? r.statusText);
  return (r.json() as Promise<WireGraph>).then((d) => (loaded = unpackGraph(d)));
}).catch((e) => { cache = null; throw e; }));
let loaded: GraphData | null = null; // the resolved download: a later mount renders with it at once, no loading frame

// Built once per page lifetime: rebuilding 5,050 nodes and their statuses on every visit to Quêtes or Succès cost
// ~230 ms of main thread on a mid-range phone. Keyed by object identity: same download, same character object.
let graphMemo: { data: GraphData; graph: Graph } | null = null;
let statusMemo: { graph: Graph; character: object; map: Map<string, Status> } | null = null;

/** Downloads the graph and builds it ahead of time (called on idle from other pages): the first visit to Quêtes or
 *  Succès then skips the download and the build. Statuses still depend on the character, so they are left to useGame. */
export function warmGame() {
  return fetchGraph().then((data) => {
    if (graphMemo?.data !== data) graphMemo = { data, graph: new Graph(data.nodes, data.extraEdges) };
  }, () => {});
}

export function useGame() {
  // Rendered into the static HTML: the browser starts the graph download with the page's JS instead of after hydration
  // (Fast 3G + 4x CPU: the fetch began at 4.1 s). Same mode and credentials as fetchGraph's fetch(), so it is reused.
  preload(GRAPH_URL, { as: 'fetch', crossOrigin: 'anonymous' });
  const [data, setData] = useState<GraphData | null>(() => loaded);
  const [error, setError] = useState<string | null>(null);
  const ch = useCharacter();

  useEffect(() => { fetchGraph().then(setData, (e: Error) => setError(e.message)); }, []);

  const graph = useMemo(() => {
    if (!data) return null;
    if (graphMemo?.data !== data) graphMemo = { data, graph: new Graph(data.nodes, data.extraEdges) };
    return graphMemo.graph;
  }, [data]);
  const dofusQuests = useMemo(() => new Set(data?.dofusQuests ?? []), [data]);
  const guidedQuests = useMemo(() => new Set(data?.guidedQuests ?? []), [data]);
  const categoryName = useMemo(() => new Map(data?.categories.map((c) => [c.id, c.name]) ?? []), [data]);
  // during render (not in an effect) so links rendered in this same pass already use the slugs
  useMemo(() => data && setRegionSlugs(regionSlugMap(data.categories)), [data]);
  const statuses = useMemo(() => {
    if (!graph) return new Map<string, Status>();
    if (statusMemo?.graph === graph && statusMemo.character === ch.character) return statusMemo.map;
    const m = new Map<string, Status>();
    for (const id of graph.nodes.keys()) m.set(id, graph.status(id, ch.progress));
    statusMemo = { graph, character: ch.character, map: m };
    return m;
  }, [graph, ch.progress, ch.character]);
  const status = useCallback((id: string): Status => statuses.get(id) ?? 'unknown', [statuses]);

  return { data, error, graph, categoryName, status, ch, dofusQuests, guidedQuests };
}
