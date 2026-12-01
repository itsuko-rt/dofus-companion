import { listGuides, loadGuide } from '../../../src/companion.ts';
import { gameJson, latestDb } from '../../../src/load.ts';

// without parameters: the guides (Dofus quest chains) available; ?guide=<slug>: that guide's steps
export function GET(req: Request) {
  const slug = new URL(req.url).searchParams.get('guide');
  if (!slug) return gameJson(req, latestDb(), () => ({ guides: listGuides() }));
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) return Response.json({ error: 'guide inconnu' }, { status: 400 });
  const g = loadGuide(slug);
  return g ? gameJson(req, latestDb(), () => g) : Response.json({ error: 'guide inconnu' }, { status: 404 });
}
