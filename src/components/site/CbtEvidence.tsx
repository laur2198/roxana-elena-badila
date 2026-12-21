/**
 * „Pentru ce este eficientă CBT” (D9): adulți, copii și adolescenți, lucrul cu părinții — dovezi, nu promisiuni.
 * Portat din redesign v2/v3 (sections/CbtEvidence.tsx), cu link-ul spre chestionar (v3, draft:chestionar:link-cbt).
 * O coloană: linie fină cu punct (ca la pași), titlu serif, denumirile ca etichete de hârtie și explicațiile
 * după „Vezi detalii” (`<details>` nativ: tastatură, fără JS).
 */
import { ChevronDown, Info } from 'lucide-react';
import { CBT_EVIDENCE, type CbtGroup } from '../../content/cbt';
import { quizLinks } from '../../content/chestionar';
import { ButtonLink } from './ButtonLink';
import { Draft } from './Draft';
import { Eyebrow } from './Eyebrow';
import { revealDelay } from './reveal';
import { Words } from './Words';

function Column({ group, index }: { group: CbtGroup; index: number }) {
  return (
    <div data-reveal className={`relative border-t border-sage/50 pt-8 ${revealDelay(index)}`}>
      <span aria-hidden="true" className="absolute -top-[5px] left-0 h-[9px] w-[9px] rounded-full bg-sage" />
      <h3 className="text-display-sm"><Words text={group.title} /></h3>
      {group.lead && <p className="mt-4 max-w-[40ch] text-lg leading-relaxed text-forest-soft">{group.lead}</p>}
      {group.itemsLabel && (
        <p className="mt-6 text-sm font-semibold uppercase tracking-[0.08em] text-forest-muted">{group.itemsLabel}</p>
      )}
      <ul className={`flex flex-wrap gap-3 ${group.itemsLabel ? 'mt-3' : 'mt-6'}`}>
        {group.items.map((item) => (
          <li key={item} className="rounded-full border border-sage/40 bg-cream-light px-4 py-2 text-lg leading-snug text-forest">
            {item}
          </li>
        ))}
      </ul>
      <details className="group/details mt-6">
        <summary className="link-quiet cursor-pointer list-none [&::-webkit-details-marker]:hidden">
          {CBT_EVIDENCE.detailsLabel}
          <ChevronDown aria-hidden="true" className="h-4 w-4 transition-transform duration-300 group-open/details:rotate-180" />
        </summary>
        <dl className="mt-4 space-y-3 border-l border-sage/60 pl-5">
          {group.details.map((d) => (
            <div key={d.term} className="text-lg leading-relaxed text-forest-soft">
              <dt className="inline font-semibold text-forest">{d.term}:</dt>
              <dd className="ml-1.5 inline">{d.text}</dd>
            </div>
          ))}
        </dl>
      </details>
    </div>
  );
}

export function CbtEvidence() {
  return (
    <section id={CBT_EVIDENCE.id} aria-labelledby="cbt-evidence-title" className="mt-24 bg-sage-light py-24 md:mt-32 md:py-32">
      <div className="shell">
        <div data-reveal className="max-w-3xl">
          <Eyebrow>{CBT_EVIDENCE.eyebrow}</Eyebrow>
          <h2 id="cbt-evidence-title" className="mt-6 text-display-lg">
            <Words text={CBT_EVIDENCE.title} />
          </h2>
          <p className="lead mt-6 max-w-[54ch]">{CBT_EVIDENCE.intro}</p>
        </div>

        <div className="mt-16 grid gap-14 md:grid-cols-2 md:gap-x-12 lg:mt-20 lg:grid-cols-3 lg:gap-x-16">
          {CBT_EVIDENCE.groups.map((group, i) => (
            <Column key={group.title} group={group} index={i} />
          ))}
        </div>

        <div data-reveal className="mt-16 flex max-w-2xl items-start gap-3 lg:mt-20">
          <Info aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-accent" strokeWidth={1.75} />
          <p className="text-lg leading-relaxed text-forest-soft">{CBT_EVIDENCE.footnote}</p>
        </div>
        <Draft id="draft:chestionar:link-cbt">
          <div data-reveal className="mt-8">
            <ButtonLink href={quizLinks.cbt.to} variant="quiet" wrap>
              {quizLinks.cbt.label}
            </ButtonLink>
          </div>
        </Draft>
      </div>
    </section>
  );
}
