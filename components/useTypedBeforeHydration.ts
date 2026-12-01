'use client';
// Text typed (or autofilled) before hydration stays in the DOM, but React 19 never puts it in state,
// and typing the same text again fires no change. Attach the returned ref to a controlled field to
// hand that text over once on mount.
import { useEffect, useRef } from 'react';

/** The field's text when it differs from what the server rendered, else null. */
export const typedBeforeHydration = (el: { value: string; defaultValue: string } | null) =>
  el && el.value !== el.defaultValue ? el.value : null;

export function useTypedBeforeHydration<T extends HTMLInputElement | HTMLTextAreaElement = HTMLInputElement>(set: (value: string) => void) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const v = typedBeforeHydration(ref.current);
    if (v !== null) set(v);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- once, on mount
  return ref;
}
