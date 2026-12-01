'use client';
// Archmonster or wanted-poster checklist of the active character: filter by name, level band, series and « not done yet ».
// Links do not prefetch: the full list holds about 1,000 of them.
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { MapPin } from 'lucide-react';
import { useTypedBeforeHydration } from '../useTypedBeforeHydration';
import { useCharacter } from '../useCharacter';
import { useCaptured } from './archmonster-store';
import type { Archmonster } from '../../src/encyclopedia.ts';

const BANDS: [number, number][] = [[1, 50], [51, 100], [101, 150], [151, 200], [201, Infinity]];
const fold = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
const lvText = (a: Archmonster) => (a.lo == null ? 'niv. ?' : a.lo === a.hi ? `niv. ${a.lo}` : `niv. ${a.lo}–${a.hi}`);

interface Props { list: Archmonster[]; kind?: 'archimonstres' | 'avis-de-recherche'; verb?: string; placeholder?: string; questLabel?: string }

export default function ArchmonsterChecklist({ list, kind = 'archimonstres', verb = 'capturé', placeholder = 'Ex. Ratlbol, Cryptes…', questLabel = 'Âme demandée' }: Props) {
  const { character, sync } = useCharacter();
  const { ids, toggle } = useCaptured(kind);
  const [q, setQ] = useState('');
  const qInput = useTypedBeforeHydration(setQ);
  const [band, setBand] = useState('');
  const [group, setGroup] = useState('');
  const [hide, setHide] = useState(false);
  const captured = useMemo(() => new Set(ids), [ids]);
  const bands = useMemo(() => BANDS.map((b, i) => [b, i] as const).filter(([[lo, hi]]) => list.some((a) => (a.lo ?? 0) >= lo && (a.lo ?? 0) <= hi)), [list]);
  const groups = useMemo(() => [...new Set(list.map((a) => a.group).filter((g): g is string => !!g))].sort(), [list]);
  const shown = useMemo(() => {
    const words = fold(q).split(/\s+/).filter(Boolean);
    const [lo, hi] = band ? BANDS[Number(band)] : [0, Infinity];
    return list.filter((a) => (!hide || !captured.has(a.id)) && (!group || a.group === group) && (a.lo ?? 0) >= lo && (a.lo ?? 0) <= hi
      && words.every((w) => fold(`${a.name} ${a.group ?? ''} ${a.zones.map((z) => z.name).join(' ')}`).includes(w)));
  }, [list, q, band, group, hide, captured]);
  const done = list.filter((a) => captured.has(a.id)).length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex min-w-48 flex-1 flex-col gap-1 text-xs text-muted">Nom ou zone
          <input ref={qInput} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} className="rounded-lg border border-line bg-surface px-3 py-2 text-sm text-text" />
        </label>
        <label className="flex flex-col gap-1 text-xs text-muted">Niveau
          <select value={band} onChange={(e) => setBand(e.target.value)} className="rounded-lg border border-line bg-surface px-3 py-2 text-sm text-text">
            <option value="">Tous</option>
            {bands.map(([[lo, hi], i]) => <option key={i} value={i}>{hi === Infinity ? `${lo} et plus` : `${lo} à ${hi}`}</option>)}
          </select>
        </label>
        {groups.length > 1 && (
          <label className="flex flex-col gap-1 text-xs text-muted">Série
            <select value={group} onChange={(e) => setGroup(e.target.value)} className="rounded-lg border border-line bg-surface px-3 py-2 text-sm text-text">
              <option value="">Toutes</option>
              {groups.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </label>
        )}
        <label className="flex items-center gap-2 py-2 text-sm"><input type="checkbox" checked={hide} onChange={(e) => setHide(e.target.checked)} className="accent-[var(--color-accent)]" /> Masquer les {verb}s</label>
      </div>
      <p className="mt-3 text-sm text-muted" aria-live="polite">
        <strong className="font-display text-accent">{done} / {list.length}</strong> {verb}s par {character.name || 'ce personnage'}, {sync === 'local' ? 'enregistrés dans ce navigateur' : 'enregistrés avec votre compte'}. {shown.length} affichés.
      </p>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((a) => (
          <li key={a.id} className={`flex gap-3 rounded-xl border px-3 py-2.5 ${captured.has(a.id) ? 'border-line/50 bg-surface/30 opacity-70' : 'border-line/80 bg-surface/60'}`}>
            <input type="checkbox" checked={captured.has(a.id)} onChange={() => toggle(a.id)} aria-label={`${a.name} ${verb}`} className="mt-1 size-4 shrink-0 accent-[var(--color-accent)]" />
            <div className="min-w-0 flex-1 text-sm">
              <div className="flex items-baseline justify-between gap-2">
                <Link href={a.href} prefetch={false} className="truncate font-medium hover:text-accent">{a.name}</Link>
                <span className="shrink-0 text-xs tabular-nums text-faint">{lvText(a)}</span>
              </div>
              {groups.length > 1 && a.group && <p className="text-[11px] text-faint">{a.group}</p>}
              <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-muted">
                <MapPin size={12} aria-hidden />
                {a.zones.length ? a.zones.map((z, i) => <Link key={z.id} href={z.href} prefetch={false} className="hover:text-accent">{z.name}{i < a.zones.length - 1 ? ',' : ''}</Link>) : <span className="text-faint">zone non renseignée</span>}
              </p>
              {a.quest && <p className="mt-0.5 text-xs text-faint">{questLabel} : <Link href={a.quest.href} prefetch={false} className="hover:text-accent">{a.quest.name}</Link>{a.quest.step ? `, étape ${a.quest.step}` : ''}</p>}
            </div>
          </li>
        ))}
      </ul>
      {shown.length === 0 && <p className="mt-6 text-sm text-muted">Aucun monstre pour ces filtres.</p>}
    </div>
  );
}
