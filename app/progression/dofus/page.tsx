import type { Metadata } from 'next';
import { pageMeta } from '../../../src/seo.ts';
import { latestDb, loadDofus } from '../../../src/load.ts';
import DofusView from '../../../components/progression/DofusView';

export function generateMetadata(): Metadata {
  const db = latestDb();
  const n = db ? loadDofus(db).length : 0;
  return pageMeta({ title: n ? `Les ${n} Dofus` : 'Les Dofus', description: `Liste des ${n ? `${n} ` : ''}Dofus de DOFUS avec leur niveau et la quête ou le succès qui les donne, d'après les fichiers du jeu.`, path: '/progression/dofus' });
}
export default function Page() {
  const db = latestDb();
  return <DofusView dofus={db ? loadDofus(db) : []} />;
}
