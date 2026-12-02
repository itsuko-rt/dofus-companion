'use client';
import { useSyncExternalStore, type ReactNode } from 'react';

const WIDE = '(min-width: 768px)';
const subscribe = (cb: () => void) => { const m = matchMedia(WIDE); m.addEventListener('change', cb); return () => m.removeEventListener('change', cb); };

// Phones: in-browser tools first, the Windows pairing card last (the Windows app runs on a PC); from 768 px pairing first.
// The markup itself is reordered once hydrated so keyboard and screen-reader order match what is seen at both widths;
// the md:order-first class only covers the first paint (server HTML uses the phone order).
export default function CompanionPageLayout({ pairing, tools }: { pairing: ReactNode; tools: ReactNode }) {
  const wide = useSyncExternalStore(subscribe, () => matchMedia(WIDE).matches, () => false);
  const pairingBox = <div key="pairing" className="px-4 pb-6 md:order-first md:pb-0 md:pt-4">{pairing}</div>;
  const toolsBox = <div key="tools">{tools}</div>;
  return <div className="flex flex-col">{wide ? [pairingBox, toolsBox] : [toolsBox, pairingBox]}</div>;
}
