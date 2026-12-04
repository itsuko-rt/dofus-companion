'use client';
import SourceLabel from '../professions/SourceLabel';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { almanaxEntryOf, nextOfferingDay, parisDay, type AlmanaxEntry, type Day } from '../../src/almanax-shared.ts';
import { fetchAlmanax } from '../AlmanaxCard';
import { groupObjectives, objectiveTargets, unlocatedLabel } from '../../src/objective-targets.ts';
import { encyHref } from '../../src/encyclopedia-shared.ts';
import { cosmeticRewards, mergeCosmetics } from '../../src/rewards.ts';
import { BookOpen, CalendarDays, Check, CheckCheck, ExternalLink, Gift, GitBranch, Link2, MapPin, RotateCcw, Timer, Trophy, Unlock } from 'lucide-react';
import type { QuestDetails } from '../../src/load.ts';
import { reference, type Atom } from '../../src/criteria.ts';
import { describe } from '../../src/codes.ts';
import { listGroupOf, nextOnTheWay, preds, wayToComplete } from '../../src/views.ts';
import { nodeName, type GNode, type Graph, type Status } from '../../src/graph.ts';
import { SUPPORTED_BREEDS } from '../breeds';
import { Button, Drawer, STATUS, StatusPill } from '../ui';
import { questHref } from './NextSteps';
import type { Mark, useCharacter } from '../useCharacter';

/** One game condition as a sentence a new player understands. */
function plain(a: Atom, g: Graph): { text: string; link?: string } {
  const ref = reference(a);
  if (ref) {
    const n = g.nodes.get(ref.node);
    const name = n ? `« ${nodeName(n)} »` : ref.node;
    const what = ref.node.startsWith('ach:') ? 'le succès' : 'la quête';
    return { text: ref.negated ? `Ne pas avoir terminé ${what} ${name} (choix exclusif)` : `Terminer ${what} ${name}`, link: n?.id };
  }
  const v = Number(a.value.split(',')[0]);
  switch (a.code) {
    case 'PL': return { text: a.op === '>' ? `Atteindre le niveau ${v + 1}` : a.op === '<' ? `Être en dessous du niveau ${v}` : describe(a) };
    case 'Qa': {
      const n = g.nodes.get(`quest:${v}`);
      return { text: `${a.op === '!' ? 'Ne pas avoir en cours' : 'Avoir commencé'} « ${n ? nodeName(n) : v} »`, link: n?.id };
    }
    case 'Ps': return { text: a.op === '=' ? `Être d'alignement ${v === 1 ? 'Bontarien' : v === 2 ? 'Brâkmarien' : 'neutre'}` : describe(a) };
    case 'Pa': return { text: a.op === '>' ? `Niveau d'alignement ${v + 1} ou plus` : `Niveau d'alignement ${v}` };
    case 'PG': return { text: `${a.op === '!' ? 'Ne pas être' : 'Être'} ${SUPPORTED_BREEDS.find((b) => b.id === v)?.name ?? `de la classe n°${v}`}` };
    case 'PZ': return { text: v === 1 ? 'Être abonné' : 'Ne pas être abonné' };
    case 'Ad': return { text: 'Venir le jour de cette offrande dans l’Almanax (date ci-dessus)' };
    default: return { text: describe(a) };
  }
}

/** An objective with the monster or item it names linked to its encyclopaedia sheet (souls of « L'éternelle moisson » included). */
function Objective({ text, hrefs }: { text: string; hrefs: Map<string, string> }) {
  const t = objectiveTargets(text), name = t.monster ?? t.item, href = name ? hrefs.get(name) : undefined;
  const i = href ? text.indexOf(name!) : -1;
  if (i < 0) return <>{text}</>;
  return <>{text.slice(0, i)}<Link href={href!} prefetch={false} className="underline decoration-faint/60 underline-offset-2 hover:text-accent">{name}</Link>{text.slice(i + name!.length)}</>;
}

const longDate = (d: Day) => new Date(Date.UTC(d.year, d.month - 1, d.day))
  .toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

const INTRO: Record<Status, string> = {
  done: 'Vous avez terminé cette quête.',
  available: 'Vous pouvez la faire dès maintenant.',
  locked: 'Pour la débloquer :',
  unknown: 'Une condition doit être vérifiée en jeu :',
};

export default function QuestDrawer({ node, graph, status, ch, region, givesDofus, onMark, onSelect, onFocusChain, onClose }: {
  node: GNode; graph: Graph; status: (id: string) => Status; ch: ReturnType<typeof useCharacter>;
  region?: string; givesDofus?: boolean; onMark: (id: string, mark: Mark | 'with-prerequisites', picks?: ReadonlyMap<string, string>) => void;
  onSelect: (id: string) => void; onFocusChain?: (id: string) => void; onClose: () => void;
}) {
  const st = status(node.id);
  const missing = st === 'done' || st === 'available' ? [] : graph.blockers(node.id, ch.progress);
  const after = [...(graph.dependents.get(node.id) ?? [])].map((id) => graph.nodes.get(id)!).filter((n) => n && n.kind !== 'gate');
  const duringIds = graph.duringOnly(node.id);
  const during = after.filter((n) => n.kind !== 'achievement' && duringIds.has(n.id));
  const next = after.filter((n) => n.kind !== 'achievement' && !duringIds.has(n.id));
  const achievements = after.filter((n) => n.kind === 'achievement');
  const prereqCount = st === 'done' ? 0 : preds(graph, node.id).length;
  // a long chain: the first quests of it the character can do now, so nobody clicks back blocker by blocker
  // « OU » choices on the way: the player picks which branch « Terminer avec ses prérequis » marks (first option by default)
  const [picks, setPicks] = useState<ReadonlyMap<string, string>>(new Map());
  useEffect(() => setPicks(new Map()), [node.id]);
  const choices = st === 'done' || prereqCount === 0 ? [] : wayToComplete(graph, node.id, ch.progress.done, picks).choices;
  const way = st === 'locked' ? nextOnTheWay(graph, node.id, ch.progress.done, status, picks) : null;
  const isActive = ch.progress.active.has(node.id);
  const [details, setDetails] = useState<QuestDetails | null>(null);
  const [unlocked, setUnlocked] = useState<GNode[]>([]);
  useEffect(() => {
    setDetails(null); setUnlocked([]);
    if (node.kind !== 'quest') return;
    const ctrl = new AbortController();
    fetch(`/api/quests/${node.refId}`, { signal: ctrl.signal }).then((r) => (r.ok ? r.json() : null)).then(setDetails, () => {});
    return () => ctrl.abort();
  }, [node.id, node.kind, node.refId]);
  const complete = () => {
    // what this completion opens, computed before saving it
    setUnlocked(graph.unlockedBy(node.id, ch.progress).map((id) => graph.nodes.get(id)!).filter((n) => n && n.kind !== 'gate'));
    onMark(node.id, 'done');
  };
  const description = details?.steps.find((s) => s.description)?.description;
  const rewards = details?.steps.flatMap((s) => s.rewards) ?? [];
  // the game repeats a reward once per level bracket (and per step): show each item once, never a sum
  const rewardItems = [...new Map(rewards.flatMap((r) => r.items).map((it) => [`${it.id}:${it.qty}`, it])).values()];
  const guide = details?.guides[0];
  const calendar = guide?.status === 'auto_almanax_calendar';
  const targetHrefs = new Map([...(details?.targets.monsters ?? []), ...(details?.targets.items ?? [])].map((t) => [t.name, t.href]));
  const kind = node.kind === 'quest' ? 'Quête' : node.kind === 'achievement' ? 'Succès' : 'Donjon';
  // « Offrande à … »: its `Ad=<id>` condition names the game calendar entry, which says on which day it is asked
  const almanaxId = node.kind === 'quest' ? almanaxEntryOf(node.criterion) : null;
  const [almanax, setAlmanax] = useState<AlmanaxEntry[] | null>(null);
  useEffect(() => { if (almanaxId != null) fetchAlmanax().then(setAlmanax, () => {}); }, [almanaxId]);
  const offering = almanaxId != null ? almanax?.find((e) => e.id === almanaxId) : undefined;
  const today = useMemo(() => parisDay(), []);
  const offeringDay = useMemo(() => (offering && almanax ? nextOfferingDay(almanax, offering.id, today) : null), [offering, almanax, today]);
  const isToday = offeringDay?.day === today.day && offeringDay.month === today.month && offeringDay.year === today.year;
  const [copied, setCopied] = useState<'ok' | 'error' | null>(null);
  useEffect(() => setCopied(null), [node.id]);
  const copyLink = async () => {
    try { await navigator.clipboard.writeText(`${location.origin}${questHref(node)}`); setCopied('ok'); } catch { setCopied('error'); }
  };
  const twin = node.start ? graph.edges.filter((e) => e.kind === 'excludes' && e.to === node.id).map((e) => graph.nodes.get(e.from)).find((t) => t?.start && t.label === node.label) : undefined;

  const row = (n: GNode) => {
    const s = STATUS[status(n.id)];
    const Icon = s.icon;
    return (
      <button key={n.id} onClick={() => onSelect(n.id)} className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-surface-2">
        <Icon size={14} className={`shrink-0 ${s.text}`} aria-label={s.label} />
        <span className="line-clamp-2 min-w-0 flex-1">{nodeName(n)}</span>
        {n.level ? <span className="shrink-0 whitespace-nowrap text-xs text-muted">niv. {n.level}</span> : null}
      </button>
    );
  };

  return (
    <Drawer open onClose={onClose} title={
      <>
        <p className="text-xs uppercase tracking-wide text-muted">{kind}{region ? ` · ${region}` : ''}{node.level ? ` · niv. ${node.level}` : ''}</p>
        <h2 className="font-display text-lg font-semibold leading-snug">{nodeName(node)}</h2>
        <div className="mt-1.5 flex flex-wrap gap-1.5"><StatusPill status={listGroupOf(st, isActive)} />
          {givesDofus && <span className="inline-flex items-center rounded-sm border border-accent/60 bg-accent/10 px-2 py-0.5 text-xs font-medium text-accent">Donne un Dofus</span>}
        </div>
      </>
    }>
      <div className="flex flex-wrap gap-2">
        {st === 'done'
          ? <Button onClick={() => onMark(node.id, null)}><RotateCcw size={15} /> Annuler « terminée »</Button>
          : <Button variant="primary" onClick={complete}><Check size={16} /> J&apos;ai terminé {node.kind === 'achievement' ? 'ce succès' : 'cette quête'}</Button>}
        {node.kind === 'quest' && st !== 'done' && (
          <Button variant="ghost" onClick={() => onMark(node.id, isActive ? null : 'active')}>
            <Timer size={15} /> {isActive ? 'Plus en cours' : 'Je l’ai commencée'}
          </Button>
        )}
        {st !== 'done' && prereqCount > 0 && (
          <Button variant="ghost" onClick={() => onMark(node.id, 'with-prerequisites', picks)} title="Marque aussi terminées toutes les quêtes qui y mènent">
            <CheckCheck size={15} /> Terminer avec ses prérequis
          </Button>
        )}
        {node.kind === 'quest' && (
          <Button variant="ghost" onClick={copyLink} title="Copie l’adresse qui ouvre cette quête sur la carte">
            <Link2 size={15} /> {copied === 'ok' ? 'Lien copié' : copied === 'error' ? 'Copie impossible' : 'Copier le lien'}
          </Button>
        )}
      </div>

      {choices.length > 0 && (
        <fieldset data-testid="way-choices" className="mt-3 rounded-xl border border-line bg-surface-2 p-3 text-sm">
          <legend className="px-1 text-xs text-muted">« Terminer avec ses prérequis » passe par {choices.length > 1 ? `${choices.length} choix` : 'un choix'} « OU » : quelle quête avez-vous faite ?</legend>
          <div className="flex flex-col gap-2">
            {choices.map((c, i) => (
              <label key={c.gate} className="flex flex-col gap-1">
                <span className="text-xs text-faint">Choix {i + 1}</span>
                <select value={c.picked} onChange={(e) => setPicks(new Map(picks).set(c.gate, e.target.value))}
                  className="rounded-md border border-line bg-surface px-2 py-1.5 text-sm text-text">
                  {c.options.map((o) => { const n = graph.nodes.get(o); return <option key={o} value={o}>{n ? nodeName(n) : o}{n?.level ? ` (niv. ${n.level})` : ''}</option>; })}
                </select>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {twin && (
        <p className="mt-4 rounded-xl border border-line bg-surface-2 p-3 text-sm">
          Cette quête existe en deux versions : celle de {node.start} et celle de{' '}
          <button type="button" onClick={() => onSelect(twin.id)} className="underline underline-offset-2 hover:text-accent">{twin.start}</button>.
          {' '}<b className="font-medium">Une seule des deux peut être faite</b> : commencer l’une ferme l’autre.
        </p>
      )}

      {unlocked.length > 0 && (
        <div role="status" className="mt-4 rounded-xl border border-accent/50 bg-accent/10 p-3">
          <p className="flex items-center gap-1.5 text-sm font-semibold text-accent"><Unlock size={15} aria-hidden /> Nouvelles quêtes débloquées</p>
          <div className="mt-1 flex flex-col">{unlocked.slice(0, 12).map(row)}</div>
        </div>
      )}

      {description && <p className="mt-4 text-sm leading-relaxed text-muted">{description}</p>}
      {details && (details.start.npc || details.start.zone) && (
        <p className="mt-3 flex items-start gap-2 text-sm"><MapPin size={15} className="mt-0.5 shrink-0 text-accent" />
          <span>Pour commencer : parlez à <b className="font-medium">{details.start.npc ?? 'un PNJ'}</b>{details.start.zone ? <> ({details.start.zone})</> : null}.</span>
        </p>
      )}

      {offering && (
        <div data-testid="offering-day" className="mt-3 flex items-start gap-2 text-sm"><CalendarDays size={15} className="mt-0.5 shrink-0 text-accent" aria-hidden />
          <div>
            <p>{isToday ? <>C’est l’offrande <b className="font-medium">d’aujourd’hui</b>.</>
              : offeringDay ? <>Prochain jour de cette offrande : <b className="font-medium">{longDate(offeringDay)}</b>.</>
              : 'Le calendrier du jeu ne lui donne aucun jour dans les quatre prochaines années.'}</p>
            {offering.name && <p className="text-xs text-muted">Bonus du jour : {offering.name}{offering.description ? ` (${offering.description})` : ''}</p>}
            <p className="text-[11px] text-faint">D’après le calendrier de l’Almanax des fichiers du jeu (jour de Paris).</p>
          </div>
        </div>
      )}

      <section className="mt-5">
        <p className="text-sm text-text">{INTRO[st]}</p>
        {missing.length > 0 && (
          <ul className="mt-2 flex flex-col gap-1.5">
            {missing.map((a, i) => {
              const p = plain(a, graph);
              return (
                <li key={i} className="flex gap-2 rounded-lg border border-line bg-surface-2 px-3 py-2 text-sm">
                  <span className="text-muted">•</span>
                  {p.link ? <button className="text-left underline decoration-faint underline-offset-2 hover:text-accent" onClick={() => onSelect(p.link!)}>{p.text}</button> : <span>{p.text}</span>}
                </li>
              );
            })}
          </ul>
        )}
        {way && way.remaining > 1 && way.ready.length > 0 && (
          <div data-testid="next-on-the-way" className="mt-3 rounded-xl border border-accent/40 bg-accent/5 p-3">
            <p className="text-sm">Il reste <b className="font-medium">{way.remaining} étapes</b> avant cette quête{way.choice ? ' (seule l’option choisie compte à chaque choix « OU »)' : ''}. À faire dès maintenant :</p>
            <div className="mt-1 flex flex-col">{way.ready.slice(0, 6).map((id) => row(graph.nodes.get(id)!))}</div>
          </div>
        )}
        {node.level ? (
          <p className="mt-3 text-xs text-muted">Niveau {node.level} conseillé : c&apos;est une indication, pas une obligation.</p>
        ) : null}
      </section>

      {node.kind === 'quest' && details && (
        <section data-testid="quest-guide" className="mt-5 rounded-xl border border-line bg-surface-2 p-3">
          <h3 className="flex items-center gap-1.5 text-sm font-semibold"><BookOpen size={15} className="text-accent" /> Besoin d’aide pour cette quête ?</h3>
          {guide ? (
            <>
              <a href={guide.url} target="_blank" rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-2 text-sm font-semibold text-accent-ink hover:brightness-110">
                <BookOpen size={15} /> {calendar ? 'Voir le calendrier de l’Almanax' : 'Lire le guide complet'} <ExternalLink size={13} />
              </a>
              <p className="mt-1.5 text-xs text-muted">Sur {guide.site}.</p>
              {calendar ? (
                <p className="mt-1 text-xs text-faint">Pas de page pour cette offrande en particulier : c’est la page commune à toutes les offrandes de l’Almanax, qui explique où les rendre et les liste jour par jour. Lien vérifié le {new Date(guide.checkedAt).toLocaleDateString('fr-FR')}. Guide externe, non officiel.</p>
              ) : guide.status === 'checked_by_hand' ? (
                <p className="mt-1 text-xs text-faint">L’adresse de cette page ne reprend pas le titre exact de la quête : nous l’avons ouverte à la main et elle guide bien cette quête. Lien vérifié le {new Date(guide.checkedAt).toLocaleDateString('fr-FR')}. Guide externe, non officiel.</p>
              ) : <p className="mt-1 text-xs text-faint">Lien trouvé automatiquement ({guide.status === 'auto_series_page' ? 'page commune aux quêtes de cette série'
                : guide.status === 'auto_title_variant' ? 'page au titre presque identique : un pluriel ou un espace près' : 'page au titre identique'}), vérifié le {new Date(guide.checkedAt).toLocaleDateString('fr-FR')}. Guide externe, non officiel.</p>}
            </>
          ) : (
            <p className="mt-1 text-sm text-muted">Aucun tutoriel n’a été trouvé à ce titre sur Dofus Pour Les Noobs pour cette quête : soit le site n’en a pas, soit sa page porte un autre nom. Nous préférons ne rien lier plutôt qu’un mauvais guide.</p>
          )}
        </section>
      )}

      {details && details.steps.some((s) => s.objectives.length) && (
        <section className="mt-5">
          <h3 className="mb-1 text-sm font-semibold">Étapes et objectifs</h3>
          <ol className="flex flex-col gap-2">
            {details.steps.map((s, i) => (
              <li key={i} className="rounded-lg border border-line bg-surface-2 p-2.5 text-sm">
                {details.steps.length > 1 && <p className="mb-1 text-xs font-medium text-muted">Étape {i + 1}{s.name && s.name !== node.label ? ` · ${s.name}` : ''}</p>}
                <ul className="flex flex-col gap-0.5">{groupObjectives(s.objectives).map((o, j) => <li key={j}>• <Objective text={o.text} hrefs={targetHrefs} />{o.count > 1 && <span className="text-muted"> (× {o.count})</span>}</li>)}</ul>
              </li>
            ))}
          </ol>
        </section>
      )}

      {details && (details.targets.monsters.length > 0 || details.targets.items.length > 0) && (
        <section className="mt-5">
          <h3 className="mb-1 text-sm font-semibold">Où trouver</h3>
          <ul className="flex flex-col gap-1 text-sm">
            {details.targets.monsters.map((m) => (
              <li key={`m${m.name}`}><Link href={m.href} prefetch={false} className="text-text hover:text-accent hover:underline">{m.name}</Link> <span className="text-xs text-muted">
                {m.zones.length > 0 && <>· vit en {m.zones.slice(0, 4).join(', ')}{m.zones.length > 4 ? ` et ${m.zones.length - 4} autres zones` : ''} </>}
                {m.dungeons.length > 0 && <>· boss {m.dungeons.length > 1 ? 'des donjons' : 'du donjon'} {m.dungeons.map((d, i) => <span key={d.href}>{i > 0 && ', '}<Link href={d.href} prefetch={false} className="hover:text-accent hover:underline">{d.name}</Link></span>)}</>}
                {!m.zones.length && !m.dungeons.length && `· ${unlocatedLabel(m.race)}`}
              </span></li>
            ))}
            {details.targets.items.map((it) => (
              <li key={`i${it.name}`}><Link href={it.href} prefetch={false} className="text-text hover:text-accent hover:underline">{it.name}</Link> <span className="text-xs">· <SourceLabel source={it.source} /></span></li>
            ))}
          </ul>
          <p className="mt-1 text-[11px] text-faint">Zones et sources d’après les fichiers du jeu ; chances de base avant prospection.</p>
        </section>
      )}

      {rewards.length > 0 && (
        <section className="mt-5">
          <h3 className="mb-1 flex items-center gap-1.5 text-sm font-semibold"><Gift size={15} className="text-accent" /> Récompenses</h3>
          <ul className="flex flex-wrap gap-1.5 text-sm">
            {rewards.some((r) => r.xp) && <li className="rounded-sm bg-surface-2 px-2.5 py-1">Expérience</li>}
            {rewards.some((r) => r.kamas) && <li className="rounded-sm bg-surface-2 px-2.5 py-1">Kamas</li>}
            {rewardItems.map((it, i) => <li key={i} className="rounded-sm bg-surface-2 px-2.5 py-1">{it.qty > 1 ? `${it.qty} × ` : ''}{it.name ? <Link href={encyHref('item', it.id, it.name)} prefetch={false} className="hover:text-accent hover:underline">{it.name}</Link> : `objet n°${it.id}`}</li>)}
            {rewards.flatMap((r) => r.spells).map((sp, i) => <li key={`s${i}`} className="rounded-sm bg-check/15 px-2.5 py-1 text-check">Sort : {sp}</li>)}
            {cosmeticRewards(mergeCosmetics(rewards)).map((c, i) => <li key={`c${i}`} className="rounded-sm bg-surface-2 px-2.5 py-1">{c.name ? `${c.kind} : ${c.name}` : c.kind}</li>)}
          </ul>
          <p className="mt-1 text-xs text-faint">Les montants d’expérience et de kamas dépendent de votre niveau.</p>
        </section>
      )}

      {next.length > 0 && (
        <section className="mt-5">
          <h3 className="mb-1 text-sm font-semibold">Ensuite, vous pourrez faire</h3>
          <div className="flex flex-col">{next.slice(0, 30).map(row)}</div>
        </section>
      )}

      {during.length > 0 && (
        <section className="mt-5">
          <h3 className="mb-1 text-sm font-semibold">Pendant cette quête, vous pourrez aussi faire</h3>
          <p className="mb-1 text-xs text-faint">Elles demandent que cette quête soit en cours, pas terminée.</p>
          <div className="flex flex-col">{during.slice(0, 30).map(row)}</div>
        </section>
      )}

      {achievements.length > 0 && (
        <section className="mt-5">
          <h3 className="mb-1 flex items-center gap-1.5 text-sm font-semibold"><Trophy size={15} className="text-accent" /> Succès liés</h3>
          <div className="flex flex-col">{achievements.slice(0, 20).map(row)}</div>
        </section>
      )}

      {onFocusChain && (
        <Button variant="ghost" className="mt-4 -ml-2" onClick={() => onFocusChain(node.id)}>
          <GitBranch size={15} /> Voir toute la chaîne qui mène à cette quête
        </Button>
      )}

      <details className="mt-5 text-xs text-muted">
        <summary className="cursor-pointer select-none">Détails techniques</summary>
        <p className="mt-2">Condition exacte dans les fichiers du jeu :</p>
        <code className="mt-1 block break-all rounded-lg bg-surface-2 p-2 text-text">{node.criterion || '(aucune)'}</code>
      </details>
    </Drawer>
  );
}
