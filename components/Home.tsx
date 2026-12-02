'use client';
import Link from 'next/link';
import { useMemo } from 'react';
import { ArrowRight, BookOpen, Castle, Compass, Egg, History, MapPin, MonitorCheck, RefreshCw, ScanLine, Swords, Trophy, UserPlus } from 'lucide-react';
import { useCompanionSync } from './companion/companion-sync';
import type { DofusInfo } from '../src/load.ts';
import { nodeName, type Graph, type Status } from '../src/graph.ts';
import { nextOnTheWay } from '../src/views.ts';
import type { Dungeon } from '../src/zones-shared.ts';
import { dungeonsNow, nextDofus } from '../src/what-now.ts';
import { encyHref } from '../src/encyclopedia-shared.ts';
import { regionSummaries, isRecommended } from '../src/regions.ts';
import { BRAND } from '../src/brand.ts';
import { SUPPORTED_BREEDS } from './breeds';
import AdSlot from './AdSlot';
import Onboarding from './character/Onboarding';
import AlmanaxCard from './AlmanaxCard';
import NextSteps, { questHref, regionPath } from './quests/NextSteps';
import { useAchievementProgress } from './progression/useAchievementProgress';
import { ButtonLink, Card, Diamond, ElementTag, ProgressBar, SectionTitle, StatusPill } from './ui';
import { PLAYSTYLES } from './useCharacter';

function Gauge({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const pct = max ? Math.round((value / max) * 100) : 0;
  return (
    <div className="min-w-0 rounded-md border border-line bg-bg/85 px-3 py-2">
      <p className="flex items-baseline justify-between gap-2">
        <span className="truncate text-xs uppercase tracking-wide text-white/75">{label}</span>
        <span className="font-display text-lg leading-none text-white">{pct} %</span>
      </p>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-sm bg-white/15">
        <div className="h-full transition-[width] duration-500 ease-out" style={{ width: `${pct}%`, background: color }} />
      </div>
      <p className="mt-1 text-[11px] text-white/60">{value} / {max}</p>
    </div>
  );
}

const SHORTCUTS = [
  { href: '/builds', label: 'Builds', text: 'Des builds réels pour votre classe et votre niveau.', icon: Swords, color: 'var(--color-sec-builds)' },
  { href: '/progression/succes', label: 'Succès', text: 'Votre journal d’aventurier, objectif par objectif.', icon: Trophy, color: 'var(--color-sec-achievements)' },
];

// GUI task 3: both ways to bring in-game progress to the site, side by side (the scanner and the Windows companion)
function SyncCard() {
  const companion = useCompanionSync();
  const sub = 'flex items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-surface-2';
  return (
    <section aria-labelledby="sync-title" className="flex h-full flex-col gap-2 rounded-md border border-line bg-surface p-4">
      <Diamond color="var(--color-sec-scan)" size={26}><RefreshCw size={15} /></Diamond>
      <h2 id="sync-title" className="font-display uppercase tracking-wide">Synchroniser</h2>
      <p className="text-sm text-muted">Votre progression dans Dofus, reportée ici.</p>
      <div className="-mx-2 mt-auto flex flex-col">
        <Link href="/progression/scan" className={sub}><ScanLine size={14} className="text-accent" aria-hidden /> Scanner une capture</Link>
        <Link href="/compagnon" className={sub}>
          <MonitorCheck size={14} className="text-accent" aria-hidden />
          Compagnon Windows <span className={`ml-auto text-xs ${companion.connected ? 'text-done' : 'text-muted'}`}>{!companion.paired ? 'non relié' : companion.connected ? 'relié' : 'déconnecté'}</span>
        </Link>
      </div>
    </section>
  );
}

function WhatNow({ dofus, dungeons, level, graph, done, status }: {
  dofus: DofusInfo[]; dungeons: Dungeon[]; level: number; graph: Graph; done: ReadonlySet<string>; status: (id: string) => Status;
}) {
  const step = nextDofus(dofus, (id) => done.has(id), status);
  // a locked Dofus quest: the first quest of its chain the character can do now, as in the quest drawer
  const way = step?.status === 'locked' ? nextOnTheWay(graph, `${step.kind}:${step.id}`, done, status) : null;
  const first = way?.ready.map((id) => graph.nodes.get(id)).find((n) => n?.kind === 'quest');
  const near = dungeonsNow(dungeons, level);
  if (!step && !near.length) return null;
  return (
    <Card>
      <SectionTitle>Que faire maintenant ?</SectionTitle>
      <div className="flex flex-col gap-4">
        {step && (
          <div>
            <h3 className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-accent"><Egg size={12} /> Prochain Dofus</h3>
            <Link href={step.kind === 'quest' ? `${regionPath(step.category)}#quest:${step.id}` : '/progression/succes'}
              className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-surface-2">
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm text-text">{step.dofus.name} <span className="text-muted">· niv. {step.dofus.levels.join(' ou ')}</span></span>
                <span className="block truncate text-xs text-muted">{step.kind === 'quest' ? 'Quête' : 'Succès'} : {step.name}</span>
              </span>
              <StatusPill status={step.status} />
            </Link>
            {first && way && (
              <Link href={questHref(first)} data-testid="dofus-next-step" className="group ml-2 flex items-center gap-2 rounded-lg border-l-2 border-accent/50 px-2 py-1.5 hover:bg-surface-2">
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs text-muted">À faire dès maintenant{way.remaining > 1 ? ` (${way.remaining} étapes avant le Dofus)` : ''} :</span>
                  <span className="block truncate text-sm text-text">{nodeName(first)}</span>
                </span>
                <ArrowRight size={14} className="text-faint group-hover:text-accent" />
              </Link>
            )}
          </div>
        )}
        {near.length > 0 && (
          <div>
            <h3 className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-accent"><Castle size={12} /> Donjons à votre niveau</h3>
            <ul className="flex flex-col">
              {near.map((d) => (
                <li key={d.id}>
                  <Link href={encyHref('dungeon', d.id, d.name)} className="group flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-surface-2">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm text-text">{d.name}</span>
                      <span className="block truncate text-xs text-muted">conseillé niv. {d.optimalLevel}{d.bosses.length ? ` · ${d.bosses.join(', ')}` : ''}</span>
                    </span>
                    <ArrowRight size={14} className="text-faint group-hover:text-accent" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Card>
  );
}

export default function Home({ dofus = [], dungeons = [] }: { dofus?: DofusInfo[]; dungeons?: Dungeon[] }) {
  const { data, graph, status, categoryName, ch, progress, recent, almost } = useAchievementProgress();
  const regions = useMemo(() => (graph && data ? regionSummaries(graph, data.categories, status, ch.character.profile.breed) : []), [graph, data, status, ch.character.profile.breed]);

  // before the browser storage is read: the site's title, so the server HTML has a heading and content
  if (!ch.ready) return (
    <section className="border-b-2 border-sec-characters bg-surface px-4 py-12">
      <div className="mx-auto max-w-5xl">
        <h1 className="title-hero text-3xl text-white">{BRAND.name}</h1>
        <p className="mt-2 max-w-xl text-muted">{BRAND.tagline}</p>
      </div>
    </section>
  );

  if (!ch.hasCharacter) {
    return (
      <div className="h-full overflow-y-auto">
        <section className="relative isolate overflow-hidden border-b border-black/40 bg-sec-characters"
          style={{ backgroundImage: `url(${SUPPORTED_BREEDS.find((b) => b.id === 9)!.art.scene})`, backgroundSize: 'cover', backgroundPosition: 'right center' }}>
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-bg via-bg/70 to-transparent" aria-hidden />
          <div className="mx-auto max-w-5xl px-4 py-6 sm:py-16">{/* phones: shorter band so the class choice shows in the first screen (GUI « Next » 2, item 2) */}
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#ffe2a6]">Bienvenue, aventurier</p>
            <h1 className="title-hero mt-2 max-w-2xl text-2xl leading-tight text-white sm:text-4xl">Votre aventure dans le Monde des Douze, étape par étape</h1>
            <p className="mt-3 max-w-xl text-sm text-white/80 sm:text-base">
              {BRAND.name} vous dit quelles quêtes faire, comment les débloquer et quel équipement porter, à partir des données officielles du jeu.
            </p>
          </div>
        </section>
        <div className="mx-auto max-w-3xl px-4 py-5 sm:py-8">
          <h2 className="mb-3 font-display text-lg">Créez votre personnage <span className="text-sm text-muted">· 30 secondes</span></h2>
          <Onboarding />
          <div className="mt-6"><AlmanaxCard /></div>
        </div>
      </div>
    );
  }

  const c = ch.character;
  const breed = SUPPORTED_BREEDS.find((b) => b.id === c.profile.breed);
  const main = regions.filter((r) => !r.side);
  const questsDone = main.reduce((s, r) => s + r.done, 0);
  const questsTotal = main.reduce((s, r) => s + r.total, 0);
  const achDone = [...progress.values()].filter((p) => p.state === 'obtained').length;
  const recommended = main.filter((r) => isRecommended(r, c.level)).slice(0, 3);
  const label = (id: string) => { const n = graph?.nodes.get(id); return n ? nodeName(n) : id; };

  return (
    <div className="h-full overflow-y-auto">
      {/* hero: the character in its class scene */}
      <section className="relative isolate overflow-hidden border-b border-black/40"
        style={{ backgroundColor: breed?.hue ?? 'var(--color-sec-characters)', backgroundImage: breed ? `url(${breed.art.scene})` : undefined, backgroundSize: 'cover', backgroundPosition: 'right center' }}>
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-bg via-bg/70 to-transparent" aria-hidden />
        <div className="mx-auto flex max-w-6xl flex-wrap items-end gap-5 px-4 py-8 sm:py-10">
          {breed ? (
            <div className="h-24 w-24 shrink-0 overflow-hidden rounded-md border-2 border-[#ffe2a6]/60 sm:h-28 sm:w-28" style={{ background: breed.hue }}>
              <img src={breed.art.portrait} alt={`Portrait de ${breed.name}`} className="h-full w-full object-cover" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
            </div>
          ) : (
            // no class yet: the empty portrait becomes the way to choose it (GUI task 5)
            <Link href="/personnage#classe" className="flex h-24 w-24 shrink-0 flex-col items-center justify-center gap-1 rounded-md border-2 border-dashed border-[#ffe2a6]/60 bg-surface-2 p-2 text-center text-xs font-medium text-[#ffe2a6] transition-colors hover:border-[#ffe2a6] hover:bg-surface sm:h-28 sm:w-28">
              <UserPlus size={22} aria-hidden /> Choisir la classe
            </Link>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#ffe2a6]">{breed ? `${breed.name} · ${breed.title}` : 'Classe non choisie'}</p>
            <h1 className="title-hero text-3xl leading-tight text-white sm:text-4xl">{c.name}</h1>
            <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-white/80">
              Niveau {c.level}
              {c.playstyle && <> · {PLAYSTYLES.find((s) => s.id === c.playstyle)?.label}</>}
              {c.element && <ElementTag element={c.element} />}
              <ButtonLink href="/personnage" variant="ghost" className="!px-2 !py-0.5 text-white/80 hover:!bg-white/10 hover:!text-white">Modifier</ButtonLink>
            </p>
          </div>
          <div className="grid w-full grid-cols-2 gap-2 sm:w-auto sm:min-w-[22rem]">
            <Gauge label="Quêtes" value={questsDone} max={questsTotal} color="var(--color-done)" />
            <Gauge label="Succès" value={achDone} max={progress.size || 1} color="var(--color-accent)" />
          </div>
        </div>
      </section>

      {/* minmax(0,1fr): a long truncated quest name must not widen the column past the screen (was 559 px at 375) */}
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-5 px-4 py-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex flex-col gap-5">
          {graph && <WhatNow dofus={dofus} dungeons={dungeons} level={c.level} graph={graph} done={ch.progress.done} status={status} />}
          <Card>
            <SectionTitle hint={`${questsDone} / ${questsTotal} quêtes`}>Objectifs du moment</SectionTitle>
            {graph ? <NextSteps graph={graph} status={status} progress={ch.progress} categoryName={categoryName} />
              : <p className="text-sm text-muted">Chargement…</p>}
            {recommended.length > 0 && (
              <>
                <p className="mb-2 mt-4 flex items-center gap-1.5 text-sm text-muted"><MapPin size={14} className="text-accent" aria-hidden /> Régions conseillées pour votre niveau</p>
                <ul className="grid gap-2 sm:grid-cols-3">
                  {recommended.map((r) => (
                    <li key={r.id}>
                      <Link href={regionPath(r.id)} className="block rounded-md border border-line bg-surface-2 p-3 transition-colors hover:border-sec-quests">
                        <span className="block truncate font-medium">{r.name}</span>
                        <span className="text-xs text-accent">{r.available} disponible{r.available > 1 ? 's' : ''}</span>
                        <ProgressBar value={r.done} max={r.total} className="mt-2 !h-1" label={`${r.name} : ${r.done} sur ${r.total}`} />
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
            <ButtonLink href="/progression/quetes" variant="primary" className="mt-4"><Compass size={15} /> Ouvrir la carte des quêtes</ButtonLink>
          </Card>

          <ul className="grid gap-3 sm:grid-cols-3">
            {SHORTCUTS.map((s) => {
              const Icon = s.icon;
              return (
                <li key={s.href}>
                  <Link href={s.href} className="flex h-full flex-col gap-2 rounded-md border border-line bg-surface p-4 transition-colors hover:border-faint">
                    <Diamond color={s.color} size={26}><Icon size={15} /></Diamond>
                    <h2 className="font-display uppercase tracking-wide">{s.label}</h2>
                    <p className="text-sm text-muted">{s.text}</p>
                  </Link>
                </li>
              );
            })}
            <li><SyncCard /></li>
          </ul>
          <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME} />
          {breed && (
            <Link href={`/personnage/sorts/${breed.slug}`} className="flex items-center gap-3 rounded-xl border border-line bg-surface p-4 hover:border-faint">
              <BookOpen size={18} className="text-accent" />
              <span className="flex-1"><span className="font-display">Sorts du {breed.name}</span><span className="block text-sm text-muted">Ce qu’ils font et quand vous les obtenez.</span></span>
            </Link>
          )}
        </div>

        <aside className="flex flex-col gap-5 lg:sticky lg:top-6 lg:self-start">
          <AlmanaxCard />
          <Card paper>
            <SectionTitle hint={<Link href="/progression/succes" className="underline">Journal</Link>}>Succès presque terminés</SectionTitle>
            {almost.length ? (
              <ul className="flex flex-col">
                {almost.map(([id, p]) => (
                  <li key={id} className="flex items-center gap-2 border-b border-line/60 py-1.5 text-sm last:border-0">
                    <span className="min-w-0 flex-1 truncate">{label(`ach:${id}`)}</span>
                    <span className={`shrink-0 text-xs ${p.state === 'ready' ? 'font-medium text-accent' : 'text-muted'}`}>{p.state === 'ready' ? 'à confirmer' : `${p.met}/${p.total}`}</span>
                  </li>
                ))}
              </ul>
            ) : <p className="text-sm text-muted">Terminez des quêtes ou cochez des objectifs : les succès proches apparaîtront ici.</p>}
            <h3 className="mb-1 mt-4 flex items-center gap-1.5 text-sm font-medium"><History size={14} /> Derniers obtenus</h3>
            {recent.length ? recent.map((r) => (
              <p key={r.id} className="flex justify-between gap-2 text-sm"><span className="truncate">{label(r.id)}</span><span className="shrink-0 text-xs text-faint">{new Date(r.at).toLocaleDateString('fr-FR')}</span></p>
            )) : <p className="text-sm text-muted">Aucun pour l’instant.</p>}
          </Card>
        </aside>
      </div>
    </div>
  );
}
