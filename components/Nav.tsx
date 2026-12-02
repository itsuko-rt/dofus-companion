'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, Compass, Home, Info, Pickaxe, Swords, UserRound, CircleUser, MonitorCheck, MonitorX } from 'lucide-react';
import { useCompanionSync } from './companion/companion-sync';
import { BRAND } from '../src/brand.ts';
import { SUPPORTED_BREEDS } from './breeds';
import { useCharacter } from './useCharacter';
import { useSession } from './account/useSession';
import { useEffect, useRef } from 'react';
import { warmGame } from './quests/useGame';

// Five sections, labelled at every width (ADR-0018): quests, achievements, Dofus, level and scanner live under
// "Progression" (sub-tabs), the equipment list under "Encyclopédie", characters behind the character chip.
const LINKS = [
  { href: '/', label: 'Accueil', icon: Home, match: (p: string) => p === '/' },
  { href: '/progression/quetes', label: 'Progression', icon: Compass, match: (p: string) => p.startsWith('/progression') },
  { href: '/encyclopedie', label: 'Encyclopédie', short: 'Encyclo', icon: BookOpen, match: (p: string) => p.startsWith('/encyclopedie') || p.startsWith('/carte') || p.startsWith('/equipement') },
  { href: '/metiers', label: 'Métiers', icon: Pickaxe, match: (p: string) => p.startsWith('/metiers') },
  { href: '/builds', label: 'Builds', icon: Swords, match: (p: string) => p.startsWith('/builds') },
];

// Once a page is loaded and the browser is idle, fetch and build the quest graph and load the graph view's code
// (~100 KB of data and the flow-graph chunk, both compressed): the first visit to Quêtes was mostly spent there.
// Skipped with data saver on, and on the pages that load them anyway.
function useWarmQuests(path: string) {
  useEffect(() => {
    if (path.startsWith('/progression/quetes') || path.startsWith('/progression/succes')) return;
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
    const run = () => { warmGame(); void import('./FlowCanvas'); };
    const idle = 'requestIdleCallback' in window; // missing in older Safari
    const id = idle ? requestIdleCallback(run, { timeout: 5000 }) : window.setTimeout(run, 2500);
    return () => { if (idle) cancelIdleCallback(id); else window.clearTimeout(id); };
  }, [path]);
}

export default function Nav() {
  const path = usePathname();
  useWarmQuests(path);
  const ch = useCharacter();
  const session = useSession();
  const companion = useCompanionSync(); // also keeps the Windows companion in sync on every page, once paired
  const breed = SUPPORTED_BREEDS.find((b) => b.id === ch.character.profile.breed)?.name;
  const breedInfo = SUPPORTED_BREEDS.find((b) => b.id === ch.character.profile.breed);
  const info = useRef<HTMLDetailsElement>(null);
  // the phone info panel also closes on a tap outside it or on Escape
  useEffect(() => {
    const close = (e: Event) => {
      const d = info.current;
      if (d?.open && (e instanceof KeyboardEvent ? e.key === 'Escape' : !d.contains(e.target as Node))) d.open = false;
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', close); };
  }, []);
  const link = (active: boolean, display = 'inline-flex') =>
    `relative ${display} h-full items-center gap-1.5 px-2.5 font-display text-[13px] uppercase tracking-wide transition ${active
      ? 'text-white after:absolute after:inset-x-2 after:bottom-0 after:h-[3px] after:bg-cta-hi'
      : 'text-muted hover:text-white'}`;
  return (
    <nav className="flex h-14 shrink-0 items-center gap-1 overflow-x-auto border-b border-line bg-[#1b1611] px-3" aria-label="Navigation principale">
      <Link href="/" className="mr-3 flex h-full shrink-0 items-center gap-2" aria-label={BRAND.name}>
        <img src="/favicon-96x96.png" alt="" width={30} height={30} />
        <span className="hidden font-display text-[15px] uppercase tracking-wide text-[#ffe2a6] xl:inline">{BRAND.name}</span>
      </Link>
      {/* from 768 px: the sections in the top bar, icon + word */}
      {LINKS.map((l) => {
        const Icon = l.icon;
        const active = l.match(path);
        return (
          <Link key={l.href} href={l.href} aria-current={active ? 'page' : undefined} className={link(active, 'hidden md:inline-flex')}>
            {/* words only at 768–1023 px, so the companion and account links fit without a sideways scroll (GUI task 7) */}
            <Icon size={15} aria-hidden className="hidden lg:block" /> {l.label}
          </Link>
        );
      })}
      {/* phone: the same sections in a tab bar at the bottom of the screen (the body keeps room for it in layout.tsx) */}
      <div className="fixed inset-x-0 bottom-0 z-40 grid h-14 grid-cols-5 border-t border-line bg-[#1b1611] md:hidden">
        {LINKS.map((l) => {
          const Icon = l.icon;
          const active = l.match(path);
          return (
            <Link key={l.href} href={l.href} aria-current={active ? 'page' : undefined} aria-label={l.label}
              className={`relative flex flex-col items-center justify-center gap-0.5 text-[11px] ${active ? 'text-white after:absolute after:inset-x-3 after:top-0 after:h-[3px] after:bg-cta-hi' : 'text-muted'}`}>
              <Icon size={18} aria-hidden /> {l.short ?? l.label}
            </Link>
          );
        })}
      </div>
      {/* phone: the fan-site notice stays in sight and opens the site's info links, in place of the footer line (GUI task 4);
          key={path} closes it after a navigation; the panel is fixed because the bar's overflow would clip it */}
      <details key={path} ref={info} className="group min-w-0 md:hidden">
        <summary className="flex cursor-pointer list-none items-center gap-1.5 text-[10px] leading-tight text-faint hover:text-text [&::-webkit-details-marker]:hidden">
          <Info size={14} aria-hidden className="shrink-0" />
          <span className="max-w-[8.5rem]">Site de fan, non affilié à Ankama<span className="sr-only"> : infos du site</span></span>
        </summary>
        <div className="fixed inset-x-0 top-14 z-40 border-b border-line bg-surface px-4 py-3 text-sm shadow-lg">
          <p className="mb-2 text-xs text-muted">{BRAND.disclaimer}</p>
          <ul className="flex flex-col">
            {[['/guides', 'Guides'], ['/a-propos', 'À propos'], ['/confidentialite', 'Confidentialité et cookies'], ['/mentions-legales', 'Mentions légales']].map(([href, label]) => (
              <li key={href}><Link href={href} className="block py-2 text-text hover:text-white">{label}</Link></li>
            ))}
          </ul>
        </div>
      </details>
      <div className="ml-auto flex h-full shrink-0 items-center gap-2">
        {/* the sync tools stay in sight (GUI task 3): « Compagnon » before pairing, its status after */}
        <Link href="/compagnon" aria-current={path.startsWith('/compagnon') ? 'page' : undefined}
          className={`${link(path.startsWith('/compagnon'))} ${companion.paired ? (companion.connected ? '!text-done' : '') : ''}`}
          title="Compagnon Windows"
          aria-label={!companion.paired ? 'Compagnon' : companion.connected ? `Compagnon Windows relié${companion.pending.length ? `, ${companion.pending.length} à confirmer` : ''}` : 'Compagnon Windows déconnecté'}>
          {companion.paired && !companion.connected ? <MonitorX size={16} aria-hidden /> : <MonitorCheck size={16} aria-hidden />}
          <span className="hidden 2xl:inline">Compagnon</span>
          {companion.pending.length > 0 && <span className="rounded-full bg-accent px-1.5 text-[10px] font-semibold text-accent-ink">{companion.pending.length}</span>}
        </Link>
        {/* the characters page sits behind the active character (portrait only below 1024 px) */}
        {ch.hasCharacter ? (
          <Link href="/personnage" aria-current={path.startsWith('/personnage') ? 'page' : undefined}
            aria-label={`Personnages : ${ch.character.name}, ${breed ? `${breed}, ` : ''}niveau ${ch.character.level}`}
            className="flex items-center gap-2 rounded-md border border-line bg-surface p-0.5 text-xs hover:border-faint lg:pr-3">
            <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded border border-black/40 text-muted" style={{ background: breedInfo?.hue ?? 'var(--color-surface-2)' }}>
              {!breedInfo && <UserRound size={16} aria-hidden />}
              {breedInfo && <img src={breedInfo.art.portrait} alt="" className="h-full w-full object-cover" onError={(e) => { e.currentTarget.style.display = 'none'; }} />}
            </span>
            <span className="hidden leading-tight lg:block">
              <span className="block font-medium text-text">{ch.character.name}</span>
              <span className="text-muted">{breed ? `${breed} · ` : ''}niv. {ch.character.level}</span>
            </span>
          </Link>
        ) : (
          <Link href="/personnage" aria-current={path.startsWith('/personnage') ? 'page' : undefined} aria-label="Personnages" className={link(path.startsWith('/personnage'))}>
            <UserRound size={16} aria-hidden /> <span className="hidden lg:inline">Personnage</span>
          </Link>
        )}
        <Link href="/compte" aria-current={path.startsWith('/compte') ? 'page' : undefined} aria-label="Mon compte" className={link(path.startsWith('/compte'))}>
          <CircleUser size={16} aria-hidden /> <span className="hidden lg:inline">{session.user ? session.user.email.split('@')[0] : 'Compte'}</span>
        </Link>
      </div>
    </nav>
  );
}
