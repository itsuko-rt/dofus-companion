// The `skip` option shared by the real-data tests (debt L8).
// Without `data/` they skip, so `npm test` still runs on a fresh clone. With `CI` or `REQUIRE_GAME_DATA` set, a
// missing database throws instead: a run that is meant to check the game data can no longer pass by skipping it.

export function dataSkip(db: string | null, env: Record<string, string | undefined> = process.env): false | string {
  if (db) return false;
  const required = ['CI', 'REQUIRE_GAME_DATA'].find((k) => env[k] && env[k] !== '0' && env[k] !== 'false');
  if (required) throw new Error(`No game database in data/ but ${required} is set: run \`npm run import\` first`);
  return 'run `npm run import` first';
}
