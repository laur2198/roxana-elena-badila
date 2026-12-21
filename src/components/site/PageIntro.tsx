/**
 * Începutul paginilor interioare: eyebrow, titlu mare (serif), lead. Vizibil la prima randare
 * (fără reveal). Portat din redesign v2 (PageIntro.tsx). `aside` = coloana din dreapta (fotografia).
 */
import type { ComponentChildren } from 'preact';
import { Draft } from './Draft';
import { Eyebrow } from './Eyebrow';
import { words } from './Words';

interface PageIntroProps {
  id: string;
  eyebrow: ComponentChildren;
  title: ComponentChildren;
  lead?: ComponentChildren;
  children?: ComponentChildren;
  aside?: ComponentChildren;
  /** Clase în plus pe coloana laterală (ex. `hidden lg:block`, ca rândul gol să nu lase spațiu pe mobil). */
  asideClassName?: string;
  /** ID-ul markerului de aprobare: încadrează eyebrow-ul, titlul și lead-ul. */
  draft?: string;
  /** Treapta titlului: `display-xl` (implicit) sau `article` (H1-ul articolelor, D24). */
  size?: 'display' | 'article';
}

export function PageIntro({ id, eyebrow, title, lead, children, aside, asideClassName = '', draft, size = 'display' }: PageIntroProps) {
  return (
    <section aria-labelledby={id} className="shell grid items-end gap-12 pb-16 pt-10 md:pb-20 md:pt-14 lg:grid-cols-12 lg:gap-8">
      <div className={aside ? 'lg:col-span-7' : 'lg:col-span-10'}>
        <Draft id={draft}>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 id={id} className={size === 'article' ? 'mt-6 max-w-[24ch] text-display-article' : 'mt-6 max-w-[18ch] text-display-xl font-light'}>
          {words(title)}
        </h1>
        {lead && <div className="lead mt-8">{words(lead)}</div>}
        </Draft>
        {children}
      </div>
      {aside && <div className={`lg:col-span-4 lg:col-start-9 ${asideClassName}`}>{aside}</div>}
    </section>
  );
}
