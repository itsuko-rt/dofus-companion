'use client';
// The quest tracker: region list on the left, filters and progress on top, the region's quest chains as a graph.
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useTypedBeforeHydration } from '../useTypedBeforeHydration';
import { ChevronDown, ChevronRight, CircleHelp, List as ListIcon, Map as MapIcon, Network, MousePointerClick, Search, SlidersHorizontal, Undo2, X } from 'lucide-react';
import { REGION_GROUPS, completionLabel, isRecommended, regionLayout, regionSummaries, type RegionGroup, type RegionOutline, type RegionSummary } from '../../src/regions.ts';
import { focusView, preds, prerequisitesToComplete, questListGroups, wayToComplete, type ListGroup } from '../../src/views.ts';
import { nodeName, type GNode, type Status } from '../../src/graph.ts';
import { classQuests, reservedToOtherClass } from '../../src/class-quests.ts';
import { SUPPORTED_BREEDS } from '../breeds';
import FlowCanvas from '../FlowCanvas';
import { Button, ProgressBar, STATUS } from '../ui';
import { LevelInput } from '../LevelInput';
import type { Mark } from '../useCharacter';
import QuestDrawer from './QuestDrawer';
import { questHref, regionPath, setRegionSlugs } from './NextSteps';
import { useGame } from './useGame';

const norm = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
type StatusFilter = 'all' | Status | 'active';
const STATUS_FILTERS: { id: StatusFilter; label: string }[] = [
  { id: 'all', label: 'Tous les statuts' }, { id: 'available', label: 'Disponibles' }, { id: 'active', label: 'En cours' },
  { id: 'done', label: 'Terminées' }, { id: 'locked', label: 'Verrouillées' }, { id: 'unknown', label: 'À vérifier' },
];
type GuideFilter = 'all' | 'with' | 'without';
interface Prefs { hideDone: boolean; upToLevel: boolean; status: StatusFilter; guide: GuideFilter; closedGroups: RegionGroup[]; collapsed: Record<number, string[]> }
const PREFS_KEY = 'dofus-companion:tracker:v1';
const DEFAULT_PREFS: Prefs = { hideDone: false, upToLevel: false, status: 'all', guide: 'all', closedGroups: ['side'], collapsed: {} };
// the phone's quest list: group titles
const LIST_TITLES: Record<ListGroup, string> = { active: 'En cours', available: 'Disponibles', unknown: 'À vérifier en jeu', locked: 'Verrouillées', done: 'Terminées' };
// folded until tapped (a big region, Frigost has 228 quests, was one long list); a group alone stays open
const FOLDED_LIST: ReadonlySet<ListGroup> = new Set(['locked', 'done']);
const field = 'rounded-lg border border-line bg-surface-2 px-2.5 py-1.5 text-sm text-text';

function usePrefs() {
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);
  useEffect(() => {
    try { const raw = localStorage.getItem(PREFS_KEY); if (raw) setPrefs({ ...DEFAULT_PREFS, ...JSON.parse(raw) }); } catch { /* defaults */ }
  }, []);
  const update = useCallback((patch: Partial<Prefs>) => setPrefs((p) => {
    const next = { ...p, ...patch };
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(next)); } catch { /* storage unavailable */ }
    return next;
  }), []);
  return [prefs, update] as const;
}

function Stat({ label, value, tone }: { label: string; value: number | string; tone?: string }) {
  return (
    <div className="flex min-w-0 flex-col">
      <span className={`font-display text-base font-semibold leading-tight tabular-nums ${tone ?? 'text-text'}`}>{value}</span>
      <span className="truncate text-[11px] text-muted">{label}</span>
    </div>
  );
}

// the « En cours » box shows this many quests before « Voir les N autres »: with more, the region list (the sidebar's
// job, the « Régions » sheet on a phone) started below the first screen. Never folds a single quest behind the button.
const ACTIVE_SHOWN = 5;
// regions named in the profile box; the others keep only their row's dot
const RECOMMENDED_SHOWN = 3;

// An outline row (static HTML, before the graph) has no counts yet: names, links and level ranges only.
function RegionRow({ r, current, recommended, active = 0 }: { r: RegionSummary | RegionOutline; current: boolean; recommended: boolean; active?: number }) {
  const counts = 'done' in r ? r : null;
  const activeLabel = `${active} quête${active > 1 ? 's' : ''} en cours`;
  return (
    <Link href={regionPath(r.id)} aria-current={current ? 'page' : undefined}
      className={`group block rounded-lg px-2.5 py-1.5 ${current ? 'bg-brand/15 text-text' : 'text-muted hover:bg-surface-2 hover:text-text'}`}>
      <span className="flex items-center gap-2 text-sm">
        <span className="min-w-0 flex-1 truncate">{r.name}</span>
        {active > 0 && <span className="shrink-0 text-[11px] tabular-nums text-info" title={activeLabel}><span aria-hidden>● {active}</span><span className="sr-only">, {activeLabel}</span></span>}
        {recommended && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" title="Conseillée pour votre niveau"><span className="sr-only">, conseillée pour votre niveau</span></span>}
        {counts && <span className="shrink-0 text-[11px] tabular-nums text-faint">{counts.done}/{counts.total}</span>}
      </span>
      <span className="mt-1 flex items-center gap-2">
        {counts ? <ProgressBar value={counts.done} max={counts.total} className="!h-1" label={`${r.name} : ${counts.done} sur ${counts.total}`} /> : <span className="flex-1" />}
        <span className="w-14 shrink-0 text-right text-[10.5px] text-faint">{r.levelMin === r.levelMax ? `niv. ${r.levelMin}` : `${r.levelMin}–${r.levelMax}`}</span>
      </span>
    </Link>
  );
}

export default function QuestTracker({ region: regionParam, outline }: { region?: number; outline?: RegionOutline[] }) {
  const { data, error, graph, status, categoryName, ch, dofusQuests, guidedQuests } = useGame();
  // during render, like useGame: the static region links already use the readable URLs, not the redirecting ids
  useMemo(() => outline && setRegionSlugs(new Map(outline.map((r) => [r.id, r.slug]))), [outline]);
  const router = useRouter();
  const [prefs, setPrefs] = usePrefs();
  const [selected, setSelected] = useState<string | null>(null);
  const [centerOn, setCenterOn] = useState<string | null>(null);
  const [focus, setFocus] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const queryInput = useTypedBeforeHydration(setQuery);
  const [railOpen, setRailOpen] = useState(false); // mobile only
  const [help, setHelp] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false); // mobile only
  const [undo, setUndo] = useState<{ label: string; done: string[]; active: string[] } | null>(null);
  // below 640 px the region opens as a list (the graph was cramped there); the map is one tap away. Desktop: map only.
  const [phone, setPhone] = useState(false);
  const [phoneMap, setPhoneMap] = useState(false);
  const [openList, setOpenList] = useState<ReadonlySet<ListGroup>>(new Set());
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const on = () => setPhone(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  // Deep links: /progression/quetes/19#quest:1642
  useEffect(() => {
    // a deep link opens the map, framed on its quest, on a phone too
    const read = () => { const h = decodeURIComponent(window.location.hash.slice(1)); if (h) { setSelected(h); setCenterOn(h); setPhoneMap(true); } };
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);

  const level = ch.character.level;
  const regions = useMemo(() => (graph && data ? regionSummaries(graph, data.categories, status, ch.character.profile.breed) : []), [graph, data, status, ch.character.profile.breed]);
  // Without a region in the URL: the first region recommended for the character's level.
  const region = regionParam ?? (regions.find((r) => isRecommended(r, level)) ?? regions.find((r) => r.group === 'regions') ?? regions.find((r) => !r.side))?.id;
  const summary = regions.find((r) => r.id === region);
  // named at the top of the list: on a phone, the rows' dots alone were easy to miss
  const recommended = regions.filter((r) => isRecommended(r, level));
  const layout = useMemo(() => (graph && region != null ? regionLayout(graph, region) : null), [graph, region]);

  const isActive = useCallback((id: string) => ch.progress.active.has(id), [ch.progress]);
  const matches = useCallback((id: string) => {
    if (prefs.guide === 'with' ? !guidedQuests.has(id) : prefs.guide === 'without' && guidedQuests.has(id)) return false;
    if (prefs.status === 'all') return true;
    if (prefs.status === 'active') return isActive(id) && status(id) !== 'done';
    return status(id) === prefs.status;
  }, [prefs.status, prefs.guide, guidedQuests, status, isActive]);

  // Hiding is applied to the region's quests; the layout re-packs what is left.
  const breedId = ch.character.profile.breed;
  const view = useMemo(() => {
    if (!graph || !layout) return null;
    if (focus) return focusView(graph, focus);
    const keep = (id: string) => {
      const n = graph.nodes.get(id)!;
      if (reservedToOtherClass(n, breedId)) return false; // e.g. the Crâ class quest for an Iop
      if (prefs.hideDone && status(id) === 'done') return false;
      if (prefs.upToLevel && (n.level ?? 0) > level) return false;
      return true;
    };
    const quests = [...layout.linked, ...layout.singles.map((n) => n.id)].filter((id) => !id.startsWith('gate:') && keep(id));
    const set = new Set(quests);
    // an OR gate stays if it still leads to a visible quest
    for (const e of layout.edges) if (e.from.startsWith('gate:') && set.has(e.to)) set.add(e.from);
    return { nodes: set, edges: layout.edges };
  }, [graph, layout, focus, prefs.hideDone, prefs.upToLevel, status, level, breedId]);

  // guide counts for the filter's options, over the quests the map shows (not the gates)
  const guideCount = useMemo(() => {
    const ids = view ? [...view.nodes].filter((id) => id.startsWith('quest:')) : [];
    const withGuide = ids.filter((id) => guidedQuests.has(id)).length;
    return { with: withGuide, without: ids.length - withGuide };
  }, [view, guidedQuests]);
  // a status or guide filter saved last week can dim every quest of the region: say so instead of a grey map
  const noMatch = useMemo(() => !!view && (prefs.status !== 'all' || prefs.guide !== 'all')
    && ![...view.nodes].some((id) => id.startsWith('quest:') && matches(id)), [view, prefs.status, prefs.guide, matches]);
  // shown on the folded « Filtres » button (phone): a saved filter is otherwise invisible until opened
  const activeFilters = +(prefs.status !== 'all') + +(prefs.guide !== 'all') + +prefs.hideDone + +prefs.upToLevel;
  const resetFilters = () => setPrefs({ status: 'all', guide: 'all', hideDone: false, upToLevel: false });

  const showList = phone && !phoneMap && !focus;
  const listGroups = useMemo(() => (graph && view && showList ? questListGroups(graph, [...view.nodes].filter(matches), status, isActive) : []),
    [graph, view, showList, matches, status, isActive]);

  const external = useCallback((id: string) => {
    const ext = layout?.external.get(id);
    return ext?.length ? categoryName.get(ext[0].category ?? -1) ?? 'ailleurs' : null;
  }, [layout, categoryName]);
  const isDofus = useCallback((id: string) => dofusQuests.has(id), [dofusQuests]);
  const dim = useCallback((id: string) => !id.startsWith('gate:') && !matches(id), [matches]);
  const collapsed = useMemo(() => new Set(region != null ? prefs.collapsed[region] ?? [] : []), [prefs.collapsed, region]);
  const toggleChain = useCallback((chainId: string) => {
    if (region == null) return;
    const cur = new Set(prefs.collapsed[region] ?? []);
    if (cur.has(chainId)) cur.delete(chainId); else cur.add(chainId);
    setPrefs({ collapsed: { ...prefs.collapsed, [region]: [...cur] } });
  }, [prefs.collapsed, region, setPrefs]);

  const totals = useMemo(() => {
    const t = { total: 0, done: 0, available: 0, locked: 0, unknown: 0, active: 0 };
    if (!graph) return t;
    const counted = new Set(regions.filter((r) => !r.side).map((r) => r.id));
    for (const n of graph.nodes.values()) {
      if (n.kind !== 'quest' || !counted.has(n.category ?? -1) || reservedToOtherClass(n, breedId)) continue;
      t.total++;
      t[status(n.id)]++;
      if (isActive(n.id) && status(n.id) !== 'done') t.active++;
    }
    return t;
  }, [graph, regions, status, isActive, breedId]);
  const myClassQuests = useMemo(() => (graph && breedId != null ? classQuests(graph, breedId) : []), [graph, breedId]);
  // the quests the character marked « en cours » and has not finished, lowest level first
  const myActiveQuests = useMemo(() => (graph ? [...ch.progress.active].map((id) => graph.nodes.get(id))
    .filter((n) => n?.kind === 'quest' && status(n.id) !== 'done').map((n) => n!)
    .sort((a, b) => (a.level ?? 0) - (b.level ?? 0) || nodeName(a).localeCompare(nodeName(b), 'fr')) : []), [graph, ch.progress, status]);
  const activeByRegion = useMemo(() => {
    const m = new Map<number, number>();
    for (const n of myActiveQuests) if (n.category != null) m.set(n.category, (m.get(n.category) ?? 0) + 1);
    return m;
  }, [myActiveQuests]);
  const [allActive, setAllActive] = useState(false);
  const activeFolds = myActiveQuests.length > ACTIVE_SHOWN + 1;

  const results = useMemo(() => {
    const q = norm(query.trim());
    if (!graph || q.length < 2) return [];
    return [...graph.nodes.values()].filter((n) => n.kind === 'quest' && norm(n.label).includes(q)).slice(0, 14);
  }, [graph, query]);

  // ---------- progress changes, all undoable
  const doUndo = () => {
    if (!undo) return;
    ch.restoreProgress(undo.done, undo.active);
    setUndo(null);
  };
  useEffect(() => {
    if (!undo) return;
    const t = setTimeout(() => setUndo(null), 10_000);
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) { e.preventDefault(); doUndo(); }
    };
    window.addEventListener('keydown', onKey);
    return () => { clearTimeout(t); window.removeEventListener('keydown', onKey); };
  }, [undo]); // doUndo only reads `undo`

  const regionGroups = (rows: (RegionSummary | RegionOutline)[]) => REGION_GROUPS.map((g) => {
    const rs = rows.filter((r) => r.group === g.id);
    if (!rs.length) return null;
    const open = !prefs.closedGroups.includes(g.id) || rs.some((r) => r.id === region);
    const counts = rs.every((r) => 'done' in r) ? (rs as RegionSummary[]) : null;
    // a closed group hides its rows' « ● N »: the header carries their sum
    const active = open ? 0 : rs.reduce((s, r) => s + (activeByRegion.get(r.id) ?? 0), 0);
    const activeLabel = `${active} quête${active > 1 ? 's' : ''} en cours`;
    return (
      <section key={g.id}>
        <button aria-expanded={open} onClick={() => setPrefs({ closedGroups: open ? [...prefs.closedGroups, g.id] : prefs.closedGroups.filter((x) => x !== g.id) })}
          className="flex w-full items-center gap-1.5 rounded-md px-1 py-1 text-left text-[11px] font-semibold uppercase tracking-wide text-faint hover:text-text">
          {open ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
          <span className="flex-1">{g.label}</span>
          {active > 0 && <span className="font-normal normal-case tabular-nums text-info" title={activeLabel}><span aria-hidden>● {active}</span><span className="sr-only">, {activeLabel}</span></span>}
          {counts && <span className="font-normal normal-case tabular-nums">{counts.reduce((s, r) => s + r.done, 0)}/{counts.reduce((s, r) => s + r.total, 0)}</span>}
        </button>
        {open && <div className="mt-1 flex flex-col gap-0.5">{rs.map((r) => <RegionRow key={r.id} r={r} current={r.id === region} recommended={'done' in r && isRecommended(r, level)} active={activeByRegion.get(r.id)} />)}</div>}
      </section>
    );
  });
  const railButton = (
    <button className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-sm md:hidden" onClick={() => setRailOpen(true)}>
      <MapIcon size={15} /> Régions
    </button>
  );
  const shell = (sidebar: ReactNode, main: ReactNode) => (
    <div className="relative flex h-full min-h-0">
      {/* sidebar: always visible on desktop, a sheet on mobile */}
      <aside className="hidden w-64 shrink-0 overflow-y-auto border-r border-line bg-surface md:block">{sidebar}</aside>
      {railOpen && (
        <div className="absolute inset-0 z-30 flex md:hidden">
          <aside className="w-72 max-w-[85%] overflow-y-auto border-r border-line bg-surface" onClick={(e) => (e.target as HTMLElement).closest('a') && setRailOpen(false)}>{sidebar}</aside>
          <button aria-label="Fermer la liste des régions" className="flex-1 bg-black/50" onClick={() => setRailOpen(false)} />
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col">{main}</div>
    </div>
  );

  if (error) return <p className="p-8 text-sm text-muted">Impossible de charger les quêtes : {error}</p>;
  if (!graph || !data || !view || !summary || region == null) {
    const loading = <p className="p-8 text-sm text-muted">Chargement des quêtes…</p>;
    // From the static HTML: the region list already works as links while the game graph downloads.
    return outline?.length ? shell(<nav aria-label="Régions" className="flex flex-col gap-3 p-3">{regionGroups(outline)}</nav>,
      <><div className="border-b border-line bg-surface px-4 py-2.5 md:hidden">{railButton}</div>{loading}</>) : loading;
  }

  // search results and the « En cours » list: same region opens the drawer in place, another region opens that region
  const openQuest = (n: GNode) => {
    setRailOpen(false);
    if (n.category === region) { setFocus(null); setSelected(n.id); setCenterOn(n.id); }
    else router.push(questHref(n));
  };
  const select = (id: string) => {
    const n = graph.nodes.get(id);
    // a quest from another region opens its region, without reloading the page
    if (n?.kind === 'quest' && n.category !== region && !focus) router.push(`${regionPath(n.category)}#${id}`);
    else { setSelected(id); }
  };
  const mark = (id: string, m: Mark | 'with-prerequisites', picks?: ReadonlyMap<string, string>) => {
    const before = { done: [...ch.character.done], active: [...ch.character.active] };
    const nd = graph.nodes.get(id); const name = nd ? nodeName(nd) : id;
    if (m === 'with-prerequisites') {
      const ids = [...prerequisitesToComplete(graph, id, ch.progress.done, picks), id];
      const label = `« ${name} » et ${ids.length - 1} prérequis marqués terminés`;
      ch.markDone(ids, 'prerequisites', label);
      setUndo({ label, ...before });
    } else {
      const label = m === 'done' ? `« ${name} » marquée terminée` : m === 'active' ? `« ${name} » marquée en cours` : `« ${name} » n’est plus marquée`;
      ch.setMark(id, m, 'manual', label);
      setUndo({ label, ...before });
    }
  };
  const toggleDone = (id: string, withPrerequisites: boolean) => {
    // a « OU » choice on the way: open the drawer, where the player picks the branch, instead of guessing the first one
    if (withPrerequisites && wayToComplete(graph, id, ch.progress.done).choices.length) { setSelected(id); return; }
    mark(id, withPrerequisites ? 'with-prerequisites' : status(id) === 'done' ? null : 'done');
  };
  const sel = selected ? graph.nodes.get(selected) : undefined;
  const pct = completionLabel(totals.done, totals.total);
  const breed = SUPPORTED_BREEDS.find((b) => b.id === ch.character.profile.breed);

  const sidebar = (
    <nav aria-label="Régions" className="flex flex-col gap-3 p-3">
      <div className="rounded-lg border border-line bg-surface-2/60 p-2.5">
        {ch.characters.length > 0 ? (
          <label className="block text-[11px] font-semibold uppercase tracking-wide text-faint">Profil
            <select value={ch.character.id} onChange={(e) => ch.select(e.target.value)} className={`${field} mt-1 block w-full normal-case tracking-normal`}>
              {ch.characters.map((c) => <option key={c.id} value={c.id}>{c.name} · niv. {c.level}</option>)}
            </select>
          </label>
        ) : <p className="text-sm text-muted">Progression non enregistrée dans un profil.</p>}
        <Link href="/personnage" className="mt-1.5 block text-xs text-brand hover:underline">{ch.characters.length ? 'Gérer les profils et sauvegardes' : 'Créer un personnage'}</Link>
        {recommended.length > 0 && (
          <p data-testid="recommended-regions" className="mt-1.5 text-xs text-muted">
            <span className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-accent align-middle" aria-hidden />
            Conseillée{recommended.length > 1 ? 's' : ''} au niv. {level} :{' '}
            {recommended.slice(0, RECOMMENDED_SHOWN).map((r, i) => (
              <span key={r.id}>{i > 0 && ', '}<Link href={regionPath(r.id)} className="text-text hover:underline">{r.name}</Link></span>
            ))}
            {recommended.length > RECOMMENDED_SHOWN && ` et ${recommended.length - RECOMMENDED_SHOWN} autre${recommended.length - RECOMMENDED_SHOWN > 1 ? 's' : ''} (●)`}
          </p>
        )}
      </div>
      {myActiveQuests.length > 0 && (
        <section aria-label="Mes quêtes en cours" className="rounded-lg border border-line p-2.5">
          <h2 className="text-[11px] font-semibold uppercase tracking-wide text-faint">En cours · {myActiveQuests.length}</h2>
          <ul className="mt-1.5 flex flex-col gap-0.5">
            {(allActive || !activeFolds ? myActiveQuests : myActiveQuests.slice(0, ACTIVE_SHOWN)).map((n) => (
              <li key={n.id}>
                <button onClick={() => openQuest(n)} className="flex w-full items-center gap-1.5 rounded px-1 py-1 text-left text-sm hover:bg-surface-2"
                  title={n.category === region ? nodeName(n) : `${nodeName(n)} · ${categoryName.get(n.category ?? -1) ?? 'autre région'}`}>
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-info" aria-hidden />
                  <span className="min-w-0 flex-1 truncate text-text">{nodeName(n)}</span>
                  {n.level != null && <span className="shrink-0 text-[10.5px] text-faint">niv. {n.level}</span>}
                </button>
              </li>
            ))}
          </ul>
          {activeFolds && (
            <button onClick={() => setAllActive(!allActive)} aria-expanded={allActive} className="mt-1 px-1 text-xs text-brand hover:underline">
              {allActive ? 'Réduire la liste' : `Voir les ${myActiveQuests.length - ACTIVE_SHOWN} autres`}
            </button>
          )}
        </section>
      )}
      {breed && myClassQuests.length > 0 && (
        <section aria-label={`Quêtes de classe ${breed.name}`} className="rounded-lg border border-line p-2.5">
          <h2 className="text-[11px] font-semibold uppercase tracking-wide text-faint">Quêtes de classe · {breed.name}</h2>
          <p className="mt-0.5 text-[11px] text-faint">Celles des autres classes sont masquées.</p>
          <ul className="mt-1.5 flex flex-col gap-0.5">
            {myClassQuests.map((n) => {
              const s = STATUS[status(n.id)];
              const Icon = s.icon;
              return (
                <li key={n.id}>
                  <Link href={questHref(n)} className="flex items-center gap-1.5 rounded px-1 py-1 text-sm hover:bg-surface-2" title={s.label}>
                    <Icon size={13} className={`shrink-0 ${s.text}`} aria-label={s.label} />
                    <span className="min-w-0 flex-1 truncate text-text">{nodeName(n)}</span>
                    <span className="shrink-0 text-[10.5px] text-faint">niv. {n.level}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
      {regionGroups(regions)}
    </nav>
  );

  return shell(sidebar, (
      <>
        {/* progress dashboard */}
        <header className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-line bg-surface px-4 py-2.5">
          {railButton}
          {/* phone: title and bar take the rest of the row (the bar was squeezed to 12 px); from 640 px unchanged */}
          <div className="min-w-0 flex-1 sm:flex-initial">
            <h1 className="title-hero text-lg leading-tight">{focus ? `Chaîne de « ${nodeName(graph.nodes.get(focus)!)} »` : summary.name}</h1>
            <div className="mt-1 flex items-center gap-2">
              <ProgressBar value={summary.done} max={summary.total} className="min-w-16 flex-1 sm:w-28 sm:flex-none" label={`Progression de ${summary.name}`} />
              <span className="whitespace-nowrap text-xs text-muted">{summary.done}/{summary.total} · niv. {summary.levelMin}–{summary.levelMax}</span>
            </div>
          </div>
          {/* mobile: one line instead of six figures (they took half of a phone screen) */}
          <p className="text-xs text-muted sm:hidden">{totals.done}/{totals.total} terminées · <span className="text-accent">{totals.available} disponibles</span>{totals.active > 0 && <> · <span className="text-info">{totals.active} en cours</span></>} · {pct}</p>
          <div className="hidden grid-cols-6 gap-x-5 gap-y-1 sm:grid lg:ml-auto" aria-label="Progression globale (hors annexes)">
            <Stat label="Quêtes" value={totals.total} />
            <Stat label="Terminées" value={totals.done} tone="text-done" />
            <Stat label="Disponibles" value={totals.available} tone="text-accent" />
            <Stat label="En cours" value={totals.active} tone="text-info" />
            <Stat label="Verrouillées" value={totals.locked} tone="text-muted" />
            <Stat label="Complétion" value={pct} />
          </div>
        </header>

        {/* filters */}
        <div className="flex flex-wrap items-center gap-2 border-b border-line bg-bg/60 px-4 py-2">
          <label className="relative min-w-48 flex-1 sm:max-w-72">
            <span className="sr-only">Rechercher une quête</span>
            <Search size={15} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-faint" />
            <input ref={queryInput} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher une quête…" className={`${field} w-full pl-8`}
              onKeyDown={(e) => e.key === 'Escape' && setQuery('')} />
            {results.length > 0 && (
              <ul className="absolute z-30 mt-1 w-full min-w-72 overflow-hidden rounded-lg border border-line bg-surface-2 shadow-xl">
                {results.map((n) => (
                  <li key={n.id}>
                    <button className="block w-full px-3 py-2 text-left text-sm hover:bg-line" onClick={() => { setQuery(''); openQuest(n); }}>
                      {nodeName(n)} <span className="text-xs text-muted">· {categoryName.get(n.category ?? -1)}{n.level ? ` · niv. ${n.level}` : ''}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </label>
          <button className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-sm sm:hidden" aria-expanded={filtersOpen} aria-controls="quest-filters" onClick={() => setFiltersOpen(!filtersOpen)}>
            <SlidersHorizontal size={15} aria-hidden /> Filtres
            {activeFilters > 0 && <span className="rounded-full bg-brand/20 px-1.5 text-[11px] font-semibold leading-4 tabular-nums text-brand"><span aria-hidden>{activeFilters}</span><span className="sr-only">, {activeFilters} filtre{activeFilters > 1 ? 's' : ''} actif{activeFilters > 1 ? 's' : ''}</span></span>}
          </button>
          <div role="group" aria-label="Affichage" className="inline-flex overflow-hidden rounded-lg border border-line sm:hidden">
            {([[false, 'Liste', ListIcon], [true, 'Carte', Network]] as const).map(([map, label, Icon]) => (
              <button key={label} aria-pressed={phoneMap === map} onClick={() => setPhoneMap(map)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-sm ${phoneMap === map ? 'bg-brand/15 text-text' : 'text-muted'}`}>
                <Icon size={15} aria-hidden /> {label}
              </button>
            ))}
          </div>
          <div id="quest-filters" className={`${filtersOpen ? 'flex' : 'hidden'} w-full flex-wrap items-center gap-2 sm:flex sm:w-auto sm:flex-1`}>
          <label className="flex items-center gap-1.5 text-sm text-muted">Niveau
            <LevelInput value={level} onLevel={ch.setLevel} className={`${field} w-16`} />
          </label>
          <label className="flex items-center gap-1.5 text-sm text-muted"><span className="sr-only">Classe</span>
            <select value={breed?.id ?? ''} onChange={(e) => ch.setProfile({ breed: e.target.value ? Number(e.target.value) : undefined })} className={field}>
              <option value="">Classe : non choisie</option>
              {SUPPORTED_BREEDS.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </label>
          <label className="text-sm"><span className="sr-only">Statut</span>
            <select value={prefs.status} onChange={(e) => setPrefs({ status: e.target.value as StatusFilter })} className={field}>
              {STATUS_FILTERS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </label>
          <label className="text-sm"><span className="sr-only">Guide Dofus Pour Les Noobs</span>
            <select value={prefs.guide} onChange={(e) => setPrefs({ guide: e.target.value as GuideFilter })} className={field}>
              <option value="all">Avec ou sans guide</option>
              <option value="with">Avec guide ({guideCount.with})</option>
              <option value="without">Sans guide ({guideCount.without})</option>
            </select>
          </label>
          <label className="flex items-center gap-1.5 text-sm text-muted">
            <input type="checkbox" checked={prefs.hideDone} onChange={(e) => setPrefs({ hideDone: e.target.checked })} className="accent-[var(--color-brand)]" /> Masquer les terminées
          </label>
          <label className="flex items-center gap-1.5 text-sm text-muted">
            <input type="checkbox" checked={prefs.upToLevel} onChange={(e) => setPrefs({ upToLevel: e.target.checked })} className="accent-[var(--color-brand)]" /> Jusqu’à mon niveau
          </label>
          <button onClick={() => setHelp(!help)} aria-expanded={help} className="ml-auto inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-sm text-muted hover:bg-surface-2 hover:text-text">
            <CircleHelp size={15} /> Aide
          </button>
          </div>
        </div>

        <section aria-label="Carte des quêtes" className="relative min-h-[60vh] flex-1">
          {help && (
            <div className="absolute right-3 top-3 z-20 w-80 rounded-md border border-line bg-surface-2 p-3 text-sm shadow-xl">
              <p className="mb-2 flex items-center gap-1.5 font-semibold"><MousePointerClick size={15} className="text-brand" /> Commandes</p>
              <ul className="flex flex-col gap-1 text-muted">
                <li><b className="text-text">Clic</b> : détails de la quête</li>
                <li><b className="text-text">Clic droit</b> : terminée / pas terminée</li>
                <li><b className="text-text">Maj ou Ctrl + clic droit</b> : terminer avec tous ses prérequis (s’il faut choisir une branche « OU », la fiche s’ouvre pour la choisir)</li>
                <li><b className="text-text">Ctrl + Z</b> : annuler la dernière action</li>
                <li>Chaque cadre est une chaîne de quêtes, à lire de haut en bas. Cliquez son titre pour la replier.</li>
              </ul>
              <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 border-t border-line pt-2 text-xs">
                {(['available', 'done', 'locked', 'unknown'] as Status[]).map((s) => { const I = STATUS[s].icon; return <li key={s} className={`inline-flex items-center gap-1 ${STATUS[s].text}`}><I size={12} />{STATUS[s].label}</li>; })}
                <li className="inline-flex items-center gap-1 text-info">● En cours</li>
              </ul>
            </div>
          )}
          {focus && (
            <div className="absolute left-1/2 top-3 z-10 flex -translate-x-1/2 items-center gap-3 rounded-md border border-line bg-surface-2/95 px-4 py-1.5 text-sm shadow-lg">
              <span>Tout ce qui mène à <b>« {nodeName(graph.nodes.get(focus)!)} »</b></span>
              <Button variant="ghost" className="!px-2 !py-0.5" onClick={() => setFocus(null)}>Revenir à la région</Button>
            </div>
          )}
          {noMatch && view.nodes.size > 0 && !focus && (
            <div role="status" className="absolute left-1/2 top-3 z-10 flex max-w-[92%] -translate-x-1/2 flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-md border border-line bg-surface-2/95 px-4 py-1.5 text-sm shadow-lg">
              <span>Aucune quête de cette région ne correspond aux filtres{showList ? '.' : ' : elles sont toutes grisées.'}</span>
              <Button variant="ghost" className="!px-2 !py-0.5" onClick={resetFilters}>Réinitialiser les filtres</Button>
            </div>
          )}
          {view.nodes.size > 0 && showList ? (
            <div className="absolute inset-0 overflow-y-auto px-4 py-3" aria-label={`Quêtes de ${summary.name}`} role="region">
              {listGroups.map(({ group, ids }) => { const fold = FOLDED_LIST.has(group) && listGroups.length > 1; return (
                <section key={group} className="mb-4">
                  <h2 className="text-[11px] font-semibold uppercase tracking-wide text-faint">
                    {fold ? (
                      <button aria-expanded={openList.has(group)} onClick={() => setOpenList((o) => { const n = new Set(o); if (!n.delete(group)) n.add(group); return n; })}
                        className="flex min-h-11 w-full items-center gap-1 text-left uppercase hover:text-text">
                        {openList.has(group) ? <ChevronDown size={14} aria-hidden /> : <ChevronRight size={14} aria-hidden />} {LIST_TITLES[group]} · {ids.length}
                      </button>
                    ) : <>{LIST_TITLES[group]} · {ids.length}</>}
                  </h2>
                  {(!fold || openList.has(group)) && <ul className="mt-1 flex flex-col">
                    {ids.map((id) => {
                      const n = graph.nodes.get(id)!;
                      const s = STATUS[status(id)];
                      const Icon = s.icon;
                      return (
                        <li key={id}>
                          <button onClick={() => { setSelected(id); setCenterOn(id); }} className="flex min-h-11 w-full items-center gap-2 border-b border-line/60 px-1 py-2 text-left text-sm hover:bg-surface-2">
                            {group === 'active' ? <span className="h-2 w-2 shrink-0 rounded-full bg-info" aria-hidden /> : <Icon size={14} className={`shrink-0 ${s.text}`} aria-hidden />}
                            <span className="min-w-0 flex-1 text-text">{nodeName(n)}</span>
                            {dofusQuests.has(id) && <span className="shrink-0 text-[10.5px] text-accent">Dofus</span>}
                            {n.level != null && <span className="shrink-0 text-[10.5px] text-faint">niv. {n.level}</span>}
                          </button>
                        </li>
                      );
                    })}
                  </ul>}
                </section>
              ); })}
            </div>
          ) : view.nodes.size > 0 ? (
            <FlowCanvas graph={graph} nodeIds={view.nodes} edges={view.edges} status={status} isActive={isActive} selected={selected}
              onSelect={select} onToggleDone={toggleDone} viewKey={focus ? `f${focus}` : `r${region}`} external={focus ? undefined : external}
              dofus={isDofus} dim={dim} collapsed={focus ? undefined : collapsed} onToggleChain={focus ? undefined : toggleChain} centerOn={centerOn}
              fitIds={focus ? [focus, ...preds(graph, focus).map((e) => e.from)] : undefined} />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center text-sm text-muted">
              Aucune quête ne correspond aux filtres dans cette région.
              <Button variant="ghost" onClick={resetFilters}>Réinitialiser les filtres</Button>
            </div>
          )}
          {sel && sel.kind !== 'gate' && (
            <QuestDrawer node={sel} graph={graph} status={status} ch={ch} region={categoryName.get(sel.category ?? -1)} givesDofus={dofusQuests.has(sel.id)}
              onMark={mark} onSelect={select} onFocusChain={(id) => { setFocus(id); setSelected(id); }}
              onClose={() => { setSelected(null); history.replaceState(null, '', window.location.pathname); }} />
          )}
          {undo && (
            <div role="status" className="absolute bottom-4 left-1/2 z-30 flex w-max max-w-[92%] -translate-x-1/2 items-center gap-3 rounded-xl border border-line bg-surface-2 px-4 py-2 text-sm shadow-2xl">
              <span className="line-clamp-2 min-w-0">{undo.label}</span>
              <button onClick={doUndo} className="-my-3 inline-flex shrink-0 items-center gap-1 py-3 font-semibold text-brand hover:underline"><Undo2 size={14} /> Annuler</button>
              <button aria-label="Fermer" onClick={() => setUndo(null)} className="-m-3.5 inline-flex size-11 shrink-0 items-center justify-center text-faint hover:text-text"><X size={14} /></button>
            </div>
          )}
        </section>
      </>
  ));
}
