'use client';
// « X marqué … · Annuler » after a progress change: closes itself after 10 s; Ctrl+Z (or Cmd+Z) undoes outside text fields.
import { Undo2, X } from 'lucide-react';
import { useEffect, useRef } from 'react';

export default function UndoToast({ label, onUndo, onClose, className = '' }: { label: string; onUndo: () => void; onClose: () => void; className?: string }) {
  const latest = useRef({ onUndo, onClose });
  latest.current = { onUndo, onClose };
  useEffect(() => {
    const t = setTimeout(() => latest.current.onClose(), 10_000);
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) { e.preventDefault(); latest.current.onUndo(); }
    };
    window.addEventListener('keydown', onKey);
    return () => { clearTimeout(t); window.removeEventListener('keydown', onKey); };
  }, [label]); // a new change restarts the 10 s
  return (
    <div role="status" className={`z-30 flex w-max max-w-[92%] -translate-x-1/2 items-center gap-3 rounded-xl border border-line bg-surface-2 px-4 py-2 text-sm shadow-2xl ${className}`}>
      <span className="line-clamp-2 min-w-0">{label}</span>
      <button onClick={onUndo} className="-my-3 inline-flex shrink-0 items-center gap-1 py-3 font-semibold text-brand hover:underline"><Undo2 size={14} /> Annuler</button>
      <button aria-label="Fermer" onClick={onClose} className="-m-3.5 inline-flex size-11 shrink-0 items-center justify-center text-faint hover:text-text"><X size={14} /></button>
    </div>
  );
}
