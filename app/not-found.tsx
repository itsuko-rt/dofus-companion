import type { Metadata } from 'next';
import Link from 'next/link';
import { BookOpen, Compass, Home, MapPinOff, Pickaxe, Swords } from 'lucide-react';
import { Card, PageHero, SECTION } from '../components/ui';
import EncyclopediaSearch from '../components/encyclopedia/EncyclopediaSearch';

// Every unknown address and every notFound() (sheets with an unknown id) lands here, with HTTP 404 (GUI « Next » 2, item 1).
// No `robots` here: Next.js already adds <meta name="robots" content="noindex"> to every 404 (a second tag was seen on 3100).
export const metadata: Metadata = { title: 'Page introuvable' };

const SECTIONS = [
  { href: '/', label: 'Accueil', hint: 'Votre personnage et la suite à faire', icon: Home },
  { href: '/progression/quetes', label: 'Progression', hint: 'Quêtes, succès, Dofus, niveau, scanner', icon: Compass },
  { href: '/encyclopedie', label: 'Encyclopédie', hint: 'Monstres, objets, donjons, zones, panoplies', icon: BookOpen },
  { href: '/metiers', label: 'Métiers', hint: 'Recettes et ressources par niveau', icon: Pickaxe },
  { href: '/builds', label: 'Builds', hint: 'Les builds de la communauté par classe', icon: Swords },
];

export default function NotFound() {
  return (
    <div className="h-full overflow-y-auto">
      <PageHero color={SECTION.account} width="max-w-4xl" kicker="Erreur 404" title="Page introuvable"
        icon={<MapPinOff size={26} className="text-accent" aria-hidden />}>
        <p className="max-w-2xl text-sm text-muted">Cette adresse ne mène à aucune page : elle a peut-être changé, ou la fiche n’existe pas dans les données du jeu importées ici. Cherchez-la ou repartez d’une section.</p>
        <div className="mt-2 max-w-2xl"><EncyclopediaSearch /></div>
      </PageHero>
      <nav aria-label="Sections du site" className="mx-auto max-w-4xl px-4 py-6">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SECTIONS.map(({ href, label, hint, icon: Icon }) => (
            <li key={href}>
              <Link href={href} className="block h-full rounded-md focus-visible:outline-2 focus-visible:outline-accent">
                <Card className="flex h-full items-start gap-3 hover:border-faint">
                  <Icon size={20} className="mt-0.5 shrink-0 text-accent" aria-hidden />
                  <span><span className="block font-medium text-text">{label}</span><span className="block text-sm text-muted">{hint}</span></span>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
