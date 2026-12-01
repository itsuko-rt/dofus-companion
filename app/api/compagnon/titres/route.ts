import { latestDb, staticDataMissing, loadHeadingNames } from '../../../../src/load.ts';

// Game data only (category, area and subarea names), for the Windows companion's evidence rules. Built once.
export const dynamic = 'force-static';

export function GET() {
  const db = latestDb();
  if (!db) return staticDataMissing();
  return Response.json(loadHeadingNames(db));
}
