'use client';
// Archmonsters captured (or wanted posters done) by the active character. Stored on the character since
// 2026-12-01 (ADR-0013), so they sync with the account; ticks kept under the old browser keys are moved over once.
import { useEffect } from 'react';
import { adoptBrowserChecklist, useCharacter, type ChecklistKind } from '../useCharacter';

const EMPTY: number[] = [];

export function useCaptured(list: ChecklistKind) {
  const { ready, hasCharacter, character, toggleChecklist } = useCharacter();
  useEffect(() => { if (ready && hasCharacter) adoptBrowserChecklist(character.id, list); }, [ready, hasCharacter, character.id, list]);
  return { ids: character.checklists?.[list] ?? EMPTY, toggle: (id: number) => toggleChecklist(list, id) };
}
