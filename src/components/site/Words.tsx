/**
 * Text cu cuvintele cu cratimă „lipite” când una dintre părți e scurtă (≤ 4 litere): clitice și
 * articole („să-ți”, „nu-l”, „într-o”, „site-ului”) nu se rup la capăt de rând (D24: „niciun cuvânt
 * rupt urât”). Compusele lungi („cognitiv-comportamentală”) se pot rupe la cratimă, ca în tipar,
 * altfel ar ieși din ecran la 320 px.
 */
import type { ComponentChildren } from 'preact';

const SHORT = 4;
const glued = (w: string) => w.includes('-') && w.split('-').some((p) => p.replace(/[^\p{L}]/gu, '').length <= SHORT);

export function Words({ text }: { text: string }): ComponentChildren {
  const parts = text.split(/(\s+)/);
  return (
    <>
      {parts.map((w, i) => (glued(w) ? <span key={i} className="whitespace-nowrap">{w}</span> : w))}
    </>
  );
}

/** Același lucru pentru un `ComponentChildren` care poate fi text sau markup deja pregătit. */
export const words = (c: ComponentChildren): ComponentChildren => (typeof c === 'string' ? <Words text={c} /> : c);
