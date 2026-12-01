import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dungeonsNow, nextDofus } from '../src/what-now.ts';
import type { DofusInfo } from '../src/load.ts';
import type { Status } from '../src/graph.ts';

const dofus = (name: string, level: number, quests: number[], achs: number[] = []): DofusInfo => ({
  itemId: level, iconId: null, name, level, levels: [level],
  quests: quests.map((id) => ({ id, name: `Q${id}`, category: 1 })),
  achievements: achs.map((id) => ({ id, name: `A${id}`, categoryId: 2 })),
});

test('next Dofus: an available source wins over a lower-level locked one; obtained and sourceless ones are skipped', () => {
  const list = [dofus('Loot', 1, []), dofus('Owned', 10, [1]), dofus('Locked', 20, [2]), dofus('Open', 60, [3], [4]), dofus('Far', 100, [5])];
  const statuses: Record<string, Status> = { 'quest:2': 'locked', 'quest:3': 'locked', 'ach:4': 'available', 'quest:5': 'available' };
  const step = nextDofus(list, (id) => id === 'quest:1', (id) => statuses[id] ?? 'unknown');
  assert.equal(step?.dofus.name, 'Open');
  assert.deepEqual([step?.kind, step?.id, step?.status], ['ach', 4, 'available']);
});

test('next Dofus: with nothing available, the lowest-level one; with everything obtained, none', () => {
  const list = [dofus('B', 50, [2]), dofus('A', 30, [1])];
  assert.equal(nextDofus(list, () => false, () => 'locked')?.dofus.name, 'A');
  assert.equal(nextDofus(list, () => true, () => 'done'), null);
});

test('dungeons now: enterable, within the band, closest suggested level first', () => {
  const d = (id: number, minLevel: number, optimalLevel: number) => ({ id, name: `D${id}`, minLevel, optimalLevel, bosses: [] });
  const list = [d(1, 1, 20), d(2, 30, 45), d(3, 50, 52), d(4, 35, 38), d(5, 1, 60)];
  assert.deepEqual(dungeonsNow(list, 40).map((x) => x.id), [4, 2]); // 3 cannot be entered yet, 1 and 5 are too far
  assert.deepEqual(dungeonsNow(list, 40, 1).map((x) => x.id), [4]);
});
