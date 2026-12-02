'use client';
import Link from 'next/link';
import { Fragment } from 'react';
import { ArrowRight, Egg } from 'lucide-react';
import type { DofusInfo } from '../../src/load.ts';
import { nodeName } from '../../src/graph.ts';
import { nextOnTheWay } from '../../src/views.ts';
import { useGame } from '../quests/useGame';
import { questHref, regionPath } from '../quests/NextSteps';
import { Card, PageHero, ProgressBar, SourceNote, StatusPill } from '../ui';

export default function DofusView({ dofus }: { dofus: DofusInfo[] }) {
  const { status, ch, graph } = useGame();
  // a locked source: the first quest of its chain the character can do now, as on the home page and in the quest drawer
  const nextStep = (id: string) => {
    if (!graph || status(id) !== 'locked') return null;
    const way = nextOnTheWay(graph, id, ch.progress.done, status);
    const first = way.ready.map((r) => graph.nodes.get(r)).find((n) => n?.kind === 'quest');
    if (!first) return null;
    return (
      <Link href={questHref(first)} data-testid="dofus-card-next-step" className="group ml-2 flex items-center gap-2 rounded-lg border-l-2 border-accent/50 px-2 py-1 hover:bg-surface-2">
        <span className="min-w-0 flex-1">
          <span className="block truncate text-xs text-muted">À faire dès maintenant{way.remaining > 1 ? ` (${way.remaining} étapes avant)` : ''} :</span>
          <span className="block truncate">{nodeName(first)}</span>
        </span>
        <ArrowRight size={14} className="shrink-0 text-faint group-hover:text-accent" />
      </Link>
    );
  };
  const obtained = (d: DofusInfo) =>
    d.quests.some((q) => ch.progress.done.has(`quest:${q.id}`)) || d.achievements.some((a) => ch.progress.done.has(`ach:${a.id}`));
  const owned = dofus.filter(obtained).length;

  return (
    <div className="h-full overflow-y-auto">
      <PageHero color="#7a4a12" kicker="Œufs de dragon" title="Les Dofus">
        <p className="max-w-2xl text-sm text-white/80">
          Les Dofus sont des œufs de dragon aux bonus puissants. Chacun s’obtient en terminant une quête ou un succès précis :
          ouvrez sa source pour voir toute la chaîne qui y mène.
        </p>
      </PageHero>
      <div className="mx-auto max-w-6xl px-4 py-6">
        <Card className="mt-4">
          <p className="text-sm">{owned} / {dofus.length} Dofus obtenus</p>
          <ProgressBar value={owned} max={dofus.length} className="mt-1.5" label="Dofus obtenus" />
        </Card>
        <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {dofus.map((d) => {
            const has = obtained(d);
            return (
              <li key={d.itemId}>
                <Card className={`flex h-full flex-col gap-2 ${has ? 'border-done/60' : ''}`}>
                  <div className="flex items-start gap-3">
                    <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full border ${has ? 'border-accent/70 bg-accent/15' : 'border-line bg-surface-2'}`}>
                      {/* the egg shows when there is no icon or its file is missing (icons not downloaded) */}
                      {d.iconId != null && <img src={`/ankama/items/${d.iconId}.png`} alt="" width={48} height={48} loading="lazy" className={`peer data-[missing]:hidden ${has ? '' : 'opacity-80 saturate-50'}`} onError={(e) => { e.currentTarget.dataset.missing = ''; }}
                        ref={(el) => { if (el?.complete && !el.naturalWidth) el.dataset.missing = ''; }} /* failed before hydration: onError never ran */ />}
                      <Egg size={24} aria-hidden data-testid="dofus-card-egg" className={`${d.iconId != null ? 'hidden peer-data-[missing]:block' : ''} ${has ? 'text-accent' : 'text-faint'}`} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h2 className="font-display">{d.name}</h2>
                      <p className="text-xs text-muted">niveau {d.levels.join(' ou ')}</p>
                    </div>
                    {has && <StatusPill status="done" />}
                  </div>
                  <div className="flex flex-col gap-1 text-sm">
                    {d.quests.map((q) => (
                      <Fragment key={`q${q.id}`}>
                        <Link href={`${regionPath(q.category)}#quest:${q.id}`} className="flex items-center justify-between gap-2 rounded-lg bg-surface-2 px-2.5 py-1.5 hover:bg-line">
                          <span className="line-clamp-2 min-w-0 leading-snug" title={q.name}>Quête : {q.name}</span>{graph && <StatusPill status={status(`quest:${q.id}`)} className="shrink-0" />}
                        </Link>
                        {!has && nextStep(`quest:${q.id}`)}
                      </Fragment>
                    ))}
                    {d.achievements.map((a) => (
                      <Fragment key={`a${a.id}`}>
                        <Link href="/progression/succes" className="flex items-center justify-between gap-2 rounded-lg bg-surface-2 px-2.5 py-1.5 hover:bg-line">
                          <span className="line-clamp-2 min-w-0 leading-snug" title={a.name}>Succès : {a.name}</span>{graph && <StatusPill status={status(`ach:${a.id}`)} className="shrink-0" />}
                        </Link>
                        {!has && nextStep(`ach:${a.id}`)}
                      </Fragment>
                    ))}
                    {d.quests.length + d.achievements.length === 0 && (
                      <p className="text-xs text-faint">Aucune quête ni succès ne le donne dans les données du jeu (butin, échange ou évènement).</p>
                    )}
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
        <SourceNote className="mt-6">Source : récompenses de quêtes et de succès des fichiers du jeu.</SourceNote>
      </div>
    </div>
  );
}
