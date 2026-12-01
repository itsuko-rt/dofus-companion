// Character model shared by the browser store and the account API. Anything coming from
// localStorage or a request body goes through sanitizeCharacter before being used or stored.
import type { Profile } from './criteria.ts';
import { ELEMENTS, type Element } from './spells.ts';

export type Playstyle = 'solo' | 'groupe' | 'pvp';
export const PLAYSTYLE_IDS: Playstyle[] = ['solo', 'groupe', 'pvp'];

export interface SavedBuild { source: string; id: string; name: string; level: number; url: string; savedAt: string }

export interface Character {
  id: string;
  name: string;
  level: number;
  element?: Element;
  playstyle?: Playstyle;
  profile: Profile;
  done: string[];        // node ids: quest:…, ach:…, dungeon:…
  active: string[];
  builds: SavedBuild[];  // saved community builds
  currentBuild?: string; // id of the build worn now
  notes: string;
  /** profession level per job id (1–200), declared by the player */
  jobs: Record<string, number>;
  /** audit trail of progress changes, newest last (undo, provenance, "recently completed") */
  history: HistoryEntry[];
  updatedAt: string;
  /** exact in-game name, set when the player links this profile to a character the Windows companion saw */
  gameName?: string;
  /** game server and a free account label, declared by the player (never an Ankama login) */
  server?: string;
  account?: string;
  /** when the companion last saw this character in the DOFUS window */
  lastSeenAt?: string;
  /** monster ids ticked on the archmonster and wanted-poster checklists; left out when all are empty */
  checklists?: Checklists;
}

export const CHECKLIST_KINDS = ['archimonstres', 'avis-de-recherche'] as const;
export type ChecklistKind = typeof CHECKLIST_KINDS[number];
export type Checklists = Partial<Record<ChecklistKind, number[]>>;
const MAX_CHECKLIST = 2000;
const checklistIds = (x: unknown) => (Array.isArray(x)
  ? [...new Set(x.filter((v): v is number => Number.isInteger(v) && v > 0 && v < 1e9))].slice(0, MAX_CHECKLIST) : []);

/** Only known lists with valid monster ids; undefined when nothing is ticked, so older characters keep the same JSON. */
export function sanitizeChecklists(raw: unknown): Checklists | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const out: Checklists = {};
  for (const k of CHECKLIST_KINDS) {
    const ids = checklistIds((raw as Record<string, unknown>)[k]);
    if (ids.length) out[k] = ids;
  }
  return Object.keys(out).length ? out : undefined;
}

function withChecklist(c: Character, kind: ChecklistKind, ids: number[]): Character {
  const { checklists: old, ...rest } = c;
  const checklists = sanitizeChecklists({ ...old, [kind]: ids });
  return checklists ? { ...rest, checklists } : rest;
}

/** Ticks or unticks one monster on one list. */
export function toggleChecklist(c: Character, kind: ChecklistKind, id: number): Character {
  const cur = c.checklists?.[kind] ?? [];
  return withChecklist(c, kind, cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]);
}

/** Adds ids (ticks kept in the browser before checklists moved onto the character); nothing is removed. */
export const mergeChecklist = (c: Character, kind: ChecklistKind, ids: unknown): Character =>
  withChecklist(c, kind, [...(c.checklists?.[kind] ?? []), ...checklistIds(ids)]);

/** Where a change came from. 'inferred' state is never stored: it is recomputed from game conditions. */
export type ChangeSource = 'manual' | 'import' | 'scan' | 'prerequisites' | 'companion';
export const CHANGE_SOURCES: Record<ChangeSource, string> = {
  manual: 'Coché à la main',
  import: 'Importé (sauvegarde)',
  scan: 'Capture d’écran, confirmé',
  prerequisites: 'Prérequis, confirmé',
  companion: 'Compagnon Windows',
};
/** `eventId`: the companion event that made this change; an event already in the history is never applied again */
export interface HistoryEntry { at: string; source: ChangeSource; added: string[]; removed: string[]; label: string; eventId?: string }

const MAX_IDS = 20_000;
const MAX_BUILDS = 50;
export const MAX_HISTORY = 200;
const ID_RE = /^[a-z][a-z0-9]{1,40}$/;
export const NODE_RE = /^(quest|ach|dungeon|obj):\d{1,9}$/;
export const EVENT_ID_RE = /^[a-z0-9]{10,40}$/;

/** optional fields are left out when empty, so older characters keep the same JSON */
const opt = <K extends string>(k: K, v: string) => (v ? { [k]: v } as Record<K, string> : {});

export function sanitizeCharacter(raw: unknown, fallbackId: string): Character | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const str = (x: unknown, max: number) => (typeof x === 'string' ? x.slice(0, max) : '');
  const ids = (x: unknown) => (Array.isArray(x) ? [...new Set(x.filter((v): v is string => typeof v === 'string' && NODE_RE.test(v)))].slice(0, MAX_IDS) : []);
  const int = (x: unknown, min: number, max: number) => (Number.isInteger(x) && (x as number) >= min && (x as number) <= max ? (x as number) : undefined);
  const p = (r.profile && typeof r.profile === 'object' ? r.profile : {}) as Record<string, unknown>;
  const builds = (Array.isArray(r.builds) ? r.builds : []).flatMap((b): SavedBuild[] => {
    if (!b || typeof b !== 'object') return [];
    const x = b as Record<string, unknown>;
    const url = str(x.url, 300);
    if (!/^https:\/\/dofusfashionista\.gg\//.test(url) || typeof x.id !== 'string') return [];
    return [{ source: 'Dofus Fashionista', id: str(x.id, 60), name: str(x.name, 80), level: int(x.level, 1, 200) ?? 1, url, savedAt: str(x.savedAt, 40) }];
  }).slice(0, MAX_BUILDS);
  const id = typeof r.id === 'string' && ID_RE.test(r.id) ? r.id : fallbackId;
  const checklists = sanitizeChecklists(r.checklists);
  return {
    id,
    name: str(r.name, 40).trim() || 'Mon personnage',
    level: int(Number(r.level), 1, 200) ?? 1,
    element: ELEMENTS.includes(r.element as Element) ? (r.element as Element) : undefined,
    playstyle: PLAYSTYLE_IDS.includes(r.playstyle as Playstyle) ? (r.playstyle as Playstyle) : undefined,
    profile: {
      breed: int(p.breed, 1, 99), alignmentSide: int(p.alignmentSide, 0, 3), alignmentLevel: int(p.alignmentLevel, 0, 200),
      subscribed: typeof p.subscribed === 'boolean' ? p.subscribed : undefined,
    },
    done: ids(r.done),
    active: ids(r.active),
    builds,
    currentBuild: typeof r.currentBuild === 'string' && builds.some((b) => b.id === r.currentBuild) ? r.currentBuild : undefined,
    notes: str(r.notes, 4000),
    jobs: Object.fromEntries(Object.entries(r.jobs && typeof r.jobs === 'object' && !Array.isArray(r.jobs) ? r.jobs : {})
      .filter(([k, v]) => /^\d{1,4}$/.test(k) && Number.isInteger(v) && (v as number) >= 1 && (v as number) <= 200).slice(0, 40)) as Record<string, number>,
    history: (Array.isArray(r.history) ? r.history : []).flatMap((h): HistoryEntry[] => {
      if (!h || typeof h !== 'object') return [];
      const x = h as Record<string, unknown>;
      const source = x.source as ChangeSource;
      if (typeof source !== 'string' || !Object.hasOwn(CHANGE_SOURCES, source)) return []; // not `in`: 'toString' would pass
      const eventId = typeof x.eventId === 'string' && EVENT_ID_RE.test(x.eventId) ? x.eventId : undefined;
      return [{ at: str(x.at, 40), source, added: ids(x.added).slice(0, 2000), removed: ids(x.removed).slice(0, 2000), label: str(x.label, 160), ...(eventId ? { eventId } : {}) }];
    }).slice(-MAX_HISTORY),
    updatedAt: str(r.updatedAt, 40) || new Date(0).toISOString(),
    ...opt('gameName', str(r.gameName, 40).trim()),
    ...opt('server', str(r.server, 40).trim()),
    ...opt('account', str(r.account, 40).trim()),
    ...opt('lastSeenAt', /^\d{4}-\d\d-\d\dT[\d:.]+Z$/.test(str(r.lastSeenAt, 40)) ? str(r.lastSeenAt, 40) : ''),
    ...(checklists ? { checklists } : {}),
  };
}

export const newCharacterId = () => `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

// ---------- backup file (same format for every profile, independent of the account)
export const BACKUP_APP = 'atlas-des-douze';

export const backupFile = (characters: Character[], now: string) =>
  JSON.stringify({ app: BACKUP_APP, version: 1, exportedAt: now, characters }, null, 2);

/**
 * Adds a backup's characters to `characters`; one with the same id is replaced by the file's copy.
 * Throws a message for the player when the file is unusable; `characters` is never changed then.
 */
export function mergeBackup(characters: Character[], text: string, now: string): { characters: Character[]; imported: Character[]; replaced: number } {
  let data: unknown;
  try { data = JSON.parse(text); } catch { throw new Error('Ce fichier n’est pas une sauvegarde valide (JSON illisible).'); }
  const list = (data as { characters?: unknown } | null)?.characters;
  if ((data as { app?: unknown } | null)?.app !== BACKUP_APP || !Array.isArray(list)) throw new Error('Ce fichier n’est pas une sauvegarde de ce site.');
  // stamped now so the imported copy wins over the account's on the next sync;
  // a hand-edited file may repeat an id: the last copy wins, so the list never holds two characters with one id
  const byId = new Map<string, Character>();
  for (const raw of list) {
    const c = sanitizeCharacter(raw, newCharacterId());
    if (c) { byId.delete(c.id); byId.set(c.id, { ...c, updatedAt: now }); }
  }
  const imported = [...byId.values()];
  if (!imported.length) throw new Error('Aucun personnage valide dans ce fichier.');
  const replaced = characters.filter((c) => byId.has(c.id)).length;
  return { characters: [...characters.filter((c) => !byId.has(c.id)), ...imported], imported, replaced };
}

/** How many characters one account keeps on the server (`saveCharacter` refuses a new one beyond it). */
export const MAX_CHARACTERS = 20;

/** What the player reads after an import; warns when the browser now holds more characters than an account keeps. */
export function backupImportMessage(imported: number, replaced: number, total: number): string {
  const s = (n: number) => (n > 1 ? 's' : '');
  let msg = `${imported} personnage${s(imported)} importé${s(imported)}${replaced ? ` (dont ${replaced} remplacé${s(replaced)} par la version du fichier)` : ''}.`;
  if (total > MAX_CHARACTERS) msg += ` Attention : ce navigateur contient maintenant ${total} personnages, un compte en garde ${MAX_CHARACTERS} au plus. Les ${total - MAX_CHARACTERS} en trop restent dans ce navigateur et ne se synchronisent pas avec le compte ; supprimez-en pour revenir à ${MAX_CHARACTERS}.`;
  return msg;
}
