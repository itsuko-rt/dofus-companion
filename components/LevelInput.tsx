'use client';
// Character level field (1–200). Keeps the raw text while typing, so the field can be emptied and retyped;
// the level passed on is rounded and clamped, and the field shows it again on blur.
import { useState, type ComponentProps } from 'react';
import { parseLevel } from '../src/zones-shared.ts';

export function LevelInput({ value, onLevel, onBlur, ...p }: Omit<ComponentProps<'input'>, 'value' | 'onChange' | 'type'> & { value: number; onLevel: (level: number) => void }) {
  const [text, setText] = useState<string | null>(null);
  return (
    <input type="number" min={1} max={200} {...p} value={text ?? value}
      onBlur={(e) => { setText(null); onBlur?.(e); }}
      onChange={(e) => { setText(e.target.value); const v = parseLevel(e.target.value); if (v !== null) onLevel(v); }} />
  );
}
