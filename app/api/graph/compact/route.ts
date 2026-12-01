import { latestDb, staticDataMissing, loadGraphData } from '../../../../src/load.ts';
import { packGraph } from '../../../../src/graph-wire.ts';

// What the browser downloads (components/quests/useGame.ts): /api/graph in a smaller form, built once like it.
export const dynamic = 'force-static';

export function GET() {
  const db = latestDb();
  if (!db) return staticDataMissing();
  return Response.json(packGraph(loadGraphData(db)));
}
