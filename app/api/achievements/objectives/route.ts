import { latestDb, staticDataMissing, loadObjectiveIndex } from '../../../../src/load.ts';

// achievement id → [objective id, official condition][]: static like /api/graph
export const dynamic = 'force-static';

export function GET() {
  const db = latestDb();
  if (!db) return staticDataMissing();
  return Response.json(loadObjectiveIndex(db));
}
