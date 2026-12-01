import type { Metadata } from 'next';
import { pageMeta } from '../../../src/seo.ts';
import { latestDb, loadRegionOutline } from '../../../src/load.ts';
import QuestTracker from '../../../components/quests/QuestTracker';

export const metadata: Metadata = pageMeta({ title: 'Suivi des quêtes', description: 'Carte interactive des quêtes DOFUS par région : prérequis, chaînes, statut de chaque quête et tutoriels.', path: '/progression/quetes' });

export default function Page() {
  const db = latestDb();
  return <QuestTracker outline={db ? loadRegionOutline(db) : undefined} />;
}
