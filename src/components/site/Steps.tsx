/**
 * Pași numerotați pe o linie fină de cronologie; 3 sau 4 coloane pe ecrane late.
 * Portat din redesign v2 (Steps.tsx). Titlul pasului e `h3` (sub un `h2` de secțiune).
 */
import { revealDelay } from './reveal';
import { Draft } from './Draft';
import { Words } from './Words';

export interface Step {
  number: string;
  title: string;
  text: string;
  /** ID-ul markerului de aprobare pentru un singur pas. */
  draft?: string;
}

export function Steps({ steps }: { steps: readonly Step[] }) {
  const cols = steps.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3';
  return (
    <ol className={`grid gap-x-8 gap-y-12 sm:grid-cols-2 ${cols}`}>
      {steps.map((step, i) => (
        <li key={step.number} data-reveal className={revealDelay(i)}>
          <div className="relative flex items-center gap-3 border-t border-sage/50 pt-6">
            <span aria-hidden="true" className="absolute -top-[5px] left-0 h-[9px] w-[9px] rounded-full bg-sage" />
            <span aria-hidden="true" className="font-display text-5xl italic leading-none text-accent tabular-nums">
              {step.number}
            </span>
          </div>
          <Draft id={step.draft}>
            <h3 className="mt-5 text-2xl"><Words text={step.title} /></h3>
            <p className="mt-3 text-lg leading-relaxed text-forest-soft">{step.text}</p>
          </Draft>
        </li>
      ))}
    </ol>
  );
}
