import Home from '../components/Home';
import { latestDb, loadDofus } from '../src/load.ts';
import { loadZoneData } from '../src/zones.ts';

export default function Page() {
  const db = latestDb();
  // small lists (a few dozen Dofus, a few hundred dungeons), built into the static page; empty when the data is missing
  return <Home dofus={db ? loadDofus(db) : []} dungeons={(db && loadZoneData(db)?.dungeons) || []} />;
}
