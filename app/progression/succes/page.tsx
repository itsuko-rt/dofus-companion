import type { Metadata } from 'next';
import { pageMeta } from '../../../src/seo.ts';
import { latestDb, loadAchievementCategories } from '../../../src/load.ts';
import AchievementsView from '../../../components/progression/AchievementsView';

const categories = () => { const db = latestDb(); return db ? loadAchievementCategories(db) : []; };
export function generateMetadata(): Metadata {
  const n = categories().reduce((s, c) => s + c.count, 0); // counted from the game data, none without it
  return pageMeta({ title: 'Suivi des succès', description: `${n ? `Les ${n.toLocaleString('fr-FR')}` : 'Les'} succès de DOFUS par catégorie, avec leurs objectifs, récompenses et votre progression.`, path: '/progression/succes' });
}
export default function Page() {
  return <AchievementsView categories={categories()} />;
}
