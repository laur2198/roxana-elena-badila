import type { ComponentChildren } from 'preact';

/** Etichetă mică, cu majuscule și o linie fină înainte. Portat din redesign v2 (ui/Eyebrow.tsx). */
export function Eyebrow({ children, className = '' }: { children: ComponentChildren; className?: string }) {
  return <p className={`eyebrow ${className}`}>{children}</p>;
}
