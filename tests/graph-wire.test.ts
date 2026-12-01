import { test } from 'node:test';
import assert from 'node:assert/strict';
import { packGraph, unpackGraph } from '../src/graph-wire.ts';
import type { GraphData } from '../src/load.ts';
import { dataSkip } from './game-data.ts';
import { latestDb, loadGraphData } from '../src/load.ts';

const sample: GraphData = {
  version: 'v', categories: [{ id: 7, name: 'Astrub' }],
  nodes: [
    { id: 'quest:18', kind: 'quest', refId: 18, label: 'A', criterion: 'BT=1', points: null, level: 70, category: 7 },
    { id: 'quest:526', kind: 'quest', refId: 526, label: 'B', criterion: 'Qf!527', points: null, level: null, category: 7, start: 'Pnj' },
    { id: 'ach:3', kind: 'achievement', refId: 3, label: 'C', criterion: '', points: 1, level: 10, category: 15 },
    { id: 'dungeon:1', kind: 'dungeon', refId: 1, label: 'D', criterion: '', points: null, level: 30, category: null },
  ],
  extraEdges: [{ from: 'dungeon:1', to: 'ach:3', kind: 'in_dungeon' }],
  dofusQuests: ['quest:18'], guidedQuests: ['quest:18'],
};

test('graph wire: pack then unpack gives back the same data, through JSON', () => {
  assert.deepEqual(unpackGraph(JSON.parse(JSON.stringify(packGraph(sample)))), sample);
});

test('graph wire: refuses a node whose id or order would not survive', () => {
  assert.throws(() => packGraph({ ...sample, nodes: [{ ...sample.nodes[0], id: 'quest:19' }] }));
  assert.throws(() => packGraph({ ...sample, nodes: [sample.nodes[2], sample.nodes[0]] }));
  assert.throws(() => packGraph({ ...sample, nodes: [{ ...sample.nodes[0], kind: 'gate', id: 'gate:18' }] }));
});

const db = latestDb();
test('real data: the compact graph unpacks to exactly /api/graph', { skip: dataSkip(db) }, () => {
  const d = loadGraphData(db!);
  const wire = JSON.stringify(packGraph(d));
  assert.deepEqual(unpackGraph(JSON.parse(wire)), JSON.parse(JSON.stringify(d)));
  assert.ok(wire.length < JSON.stringify(d).length * 0.6);
});
