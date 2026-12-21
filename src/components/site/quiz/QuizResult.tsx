/**
 * Rezultatul: niciodată un diagnostic. Ce are CBT dovezi, de unde poți începe, formatul și un mic prim pas.
 * Portat din redesign v3 (sections/quiz/QuizResult.tsx); `Link` → `<a href={withBase()}>`.
 */
import { ArrowRight, Info, RotateCcw } from 'lucide-react';
import type { ComponentChildren, Ref } from 'preact';
import { quizResult as copy, type Audience } from '../../../content/chestionar';
import { withBase } from '../../../lib/url';
import { ButtonLink } from '../ButtonLink';
import { Eyebrow } from '../Eyebrow';
import { ServiceFormat } from '../ServiceFormat';
import type { QuizData, QuizOutcome, QuizService } from './buildResult';

interface QuizResultProps {
  who: Audience;
  outcome: QuizOutcome;
  data: QuizData;
  onRestart: () => void;
  headingRef: Ref<HTMLHeadingElement>;
}

function Block({ title, children }: { title: string; children: ComponentChildren }) {
  return (
    <section className="border-t border-sage/40 pt-8">
      <h3 className="font-sans text-sm font-semibold uppercase tracking-[0.08em] text-forest-muted">{title}</h3>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function ServiceRow({ service }: { service: QuizService }) {
  return (
    <a
      href={withBase(`/servicii/${service.slug}/`)}
      className="group flex h-full items-start justify-between gap-4 rounded-2xl border border-sage/40 bg-cream p-5 transition-all duration-300 ease-calm hover:-translate-y-0.5 hover:border-sage-deep hover:shadow-paper"
    >
      <span>
        <span className="block font-display text-xl leading-snug text-forest transition-colors group-hover:text-accent-hover">{service.title}</span>
        {service.text && <span className="mt-2 block text-lg leading-relaxed text-forest-soft">{service.text}</span>}
      </span>
      <ArrowRight aria-hidden="true" className="mt-1.5 h-5 w-5 shrink-0 text-accent transition-transform duration-300 group-hover:translate-x-1" strokeWidth={1.75} />
    </a>
  );
}

export function QuizResult({ who, outcome, data, onRestart, headingRef }: QuizResultProps) {
  const { chosen, unknown, evidenceItems, evidenceLeads, services, evaluation, card, formatNote, situation } = outcome;
  const hasEvidence = evidenceItems.length > 0 || evidenceLeads.length > 0;

  return (
    <div data-testid="quiz-result">
      <Eyebrow>{copy.eyebrow}</Eyebrow>
      <h2 ref={headingRef} tabIndex={-1} className="mt-5 max-w-[22ch] text-display-md">
        {copy.title}
      </h2>
      <div className="mt-6 max-w-[62ch] space-y-4 text-lg leading-relaxed text-forest-soft">
        <p>{copy.intro[who]}</p>
        {unknown && <p className="font-display text-xl italic leading-snug text-forest">{copy.unknown}</p>}
        {situation.length > 0 && <p>{situation.join(' ')}</p>}
      </div>

      <p className="mt-8 flex max-w-[62ch] items-start gap-3 rounded-2xl border border-blush bg-blush-50 p-5 text-lg leading-relaxed text-forest">
        <Info aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-accent" strokeWidth={1.75} />
        <span>{copy.notDiagnosis}</span>
      </p>

      <div className="mt-10 space-y-10">
        <Block title={copy.chosenTitle}>
          <ul className="flex flex-wrap gap-2.5">
            {chosen.map((o) => (
              <li key={o.id} className="rounded-full bg-sage-light px-4 py-1.5 text-lg leading-snug text-forest">
                {o.label}
              </li>
            ))}
          </ul>
        </Block>

        <Block title={copy.evidenceTitle}>
          {hasEvidence ? (
            <div className="max-w-[62ch] space-y-4 text-lg leading-relaxed text-forest-soft">
              {evidenceItems.length > 0 && (
                <>
                  <p>{copy.evidenceLead}</p>
                  <ul className="flex flex-wrap gap-2.5">
                    {evidenceItems.map((item) => (
                      <li key={item} className="rounded-full border border-fuchsia-deep/40 bg-blush px-4 py-1.5 leading-snug text-forest">
                        {item}
                      </li>
                    ))}
                  </ul>
                  <p>{copy.evidenceNamesNote}</p>
                </>
              )}
              {evidenceLeads.map((lead) => (
                <p key={lead}>{lead}</p>
              ))}
              <p className="text-forest-muted">{data.evidence.footnote}</p>
              <ButtonLink href={copy.evidenceLink.to} variant="quiet">
                {copy.evidenceLink.label}
              </ButtonLink>
            </div>
          ) : (
            <p className="max-w-[62ch] text-lg leading-relaxed text-forest-soft">{copy.noEvidence}</p>
          )}
        </Block>

        <Block title={copy.servicesTitle}>
          <ul className="grid gap-3 md:grid-cols-2">
            {services.map((s) => (
              <li key={s.slug}>
                <ServiceRow service={s} />
              </li>
            ))}
          </ul>
          {evaluation && (
            <div className="mt-8">
              <p className="text-sm font-semibold uppercase tracking-[0.08em] text-forest-muted">{copy.evaluationTitle}</p>
              <div className="mt-3 max-w-[62ch] space-y-3 text-lg leading-relaxed text-forest-soft">
                {evaluation.notes.map((note) => (
                  <p key={note}>{note}</p>
                ))}
                <p>{copy.evaluationFormat}</p>
              </div>
              <div className="mt-4 md:max-w-[calc(50%-0.375rem)]">
                <ServiceRow service={evaluation.service} />
              </div>
            </div>
          )}
        </Block>

        {services[0] && (
          <Block title={copy.formatTitle}>
            {formatNote && <p className="mb-4 max-w-[62ch] text-lg leading-relaxed text-forest-soft">{formatNote}</p>}
            <ServiceFormat format={services[0].format} label={copy.formatLabel} />
          </Block>
        )}

        {card && (
          <Block title={copy.firstStepTitle}>
            <div className="max-w-[62ch] rounded-2xl rounded-tr-[2.5rem] border border-sage/40 bg-cream p-6 shadow-paper sm:p-8">
              <p className="font-display text-xl italic text-forest">{copy.firstStepFrom(card.title)}</p>
              <p className="mt-2 text-sm font-semibold uppercase tracking-[0.08em] text-accent">{card.firstStep.approach}</p>
              <p className="mt-4 text-lg leading-relaxed text-forest">{card.firstStep.text}</p>
              {card.safetyNote && <p className="mt-5 rounded-xl bg-blush-50 p-4 text-lg leading-relaxed text-forest-soft">{card.safetyNote}</p>}
            </div>
            <p className="mt-4 max-w-[62ch] text-base leading-relaxed text-forest-muted">{data.cardsDisclaimer}</p>
          </Block>
        )}

        <section className="rounded-[1.25rem] bg-blush px-6 py-8 sm:px-8">
          <p className="max-w-[48ch] font-display text-display-sm text-forest">{copy.ctaText}</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
            <ButtonLink href="/contact">{data.ctaLabel}</ButtonLink>
            <button type="button" onClick={onRestart} className="link-quiet">
              <RotateCcw aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
              {copy.restart}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
