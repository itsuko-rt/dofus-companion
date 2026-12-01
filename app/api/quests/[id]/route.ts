import { gameJson, latestDb, loadQuestDetails } from '../../../../src/load.ts';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const db = latestDb();
  if (!db) return Response.json({ error: 'base de jeu absente' }, { status: 503 });
  const details = loadQuestDetails(db, Number((await params).id));
  if (!details) return Response.json({ error: 'quête inconnue' }, { status: 404 });
  return gameJson(req, db, () => details);
}
