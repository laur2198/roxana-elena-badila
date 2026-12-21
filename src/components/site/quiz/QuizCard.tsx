/**
 * Chestionarul, o întrebare pe ecran. Insulă Preact (`client:load`), doar pe /chestionar/. Portat din redesign v3
 * (sections/quiz/QuizCard.tsx).
 *
 * Confidențialitate (D2): răspunsurile trăiesc DOAR în starea acestei componente. Nu ajung în URL, în storage, în
 * cookie-uri sau în rețea, și dispar când pagina se închide. Formularul nu are `action` și nu se trimite niciodată
 * nativ: până la hidratare tot fieldset-ul e `disabled` (HTML-ul static are controalele dezactivate, deci nici Enter
 * nu poate trimite nimic), iar după hidratare `onSubmit` oprește trimiterea și doar schimbă pasul.
 * Testul: docs/redesign-etapa-3/quiz-check.cjs.
 */
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'preact/hooks';
import type { JSX } from 'preact';
import {
  audienceQuestion,
  durationQuestion,
  formatQuestion,
  impactQuestion,
  problemOptions,
  problemsTitle,
  QUIZ_STEPS,
  quizUi,
  quizResult,
  type Audience,
  type CrisisVariant,
} from '../../../content/chestionar';
import { buildResult, chosenProblems, emptyAnswers, type QuizAnswers, type QuizData } from './buildResult';
import { QuizCrisis } from './QuizCrisis';
import { QuizQuestion } from './QuizQuestion';
import { QuizResult } from './QuizResult';

const TOTAL = QUIZ_STEPS;
const RESULT = TOTAL;
// Dunga de sus a cardului își schimbă culoarea la fiecare pas (motivul cardurilor de servicii).
const tabs = ['bg-blush', 'bg-sage-light', 'bg-sage', 'bg-blush', 'bg-sage-light', 'bg-sage'];

const CRISIS_VARIANT: Record<Audience, CrisisVariant> = { adult: 'self', parinte: 'self', adolescent: 'teen', copil: 'child' };

export function QuizCard({ data }: { data: QuizData }) {
  const [ready, setReady] = useState(false);
  const [answers, setAnswers] = useState<QuizAnswers>(emptyAnswers);
  const [step, setStep] = useState(0);
  const [crisis, setCrisis] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');
  // Intrarea animată a pasului: doar după ce vizitatorul a schimbat pasul, niciodată la încărcare sau la hidratare.
  const [stepped, setStepped] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  // Controalele devin active abia după hidratare (D2).
  useEffect(() => setReady(true), []);

  // După o schimbare de pas (niciodată la prima încărcare), focusul merge pe titlul nou, ca tastatura și cititorul
  // de ecran să ajungă la întrebarea nouă; regiunea live anunță unde e vizitatorul.
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    heading.current?.focus();
  }, [step, crisis]);

  const who = answers.who;
  const problemList = who ? problemOptions[who] : [];
  const crisisVariant = CRISIS_VARIANT[who ?? 'adult'];
  const selfHarmChosen = chosenProblems(answers).some((o) => o.crisis);

  const goTo = (next: number, label: string) => {
    moved.current = true;
    setStepped(true);
    setError(null);
    setCrisis(false);
    setStep(next);
    setAnnouncement(label);
  };

  const showCrisis = () => {
    moved.current = true;
    setStepped(true);
    setError(null);
    setCrisis(true);
    setAnnouncement('');
  };

  const pick = <K extends 'duration' | 'impact' | 'format'>(key: K, value: QuizAnswers[K]) => {
    setError(null);
    setAnswers((a) => ({ ...a, [key]: value }));
  };

  const pickAudience = (value: Audience) => {
    setError(null);
    setAnswers((a) => {
      if (value === a.who) return a;
      // Alt public are altă listă la pasul 2: rămân doar răspunsurile care există și acolo.
      const ids = new Set(problemOptions[value].map((o) => o.id));
      return { ...a, who: value, problems: a.problems.filter((id) => ids.has(id)) };
    });
  };

  const toggleProblem = (id: string) => {
    setError(null);
    const option = problemList.find((o) => o.id === id);
    const isOn = answers.problems.includes(id);
    let next: string[];
    if (isOn) next = answers.problems.filter((p) => p !== id);
    // „Nu știu exact” stă singur; orice altă alegere îl scoate.
    else if (option?.unknown) next = [id];
    else next = [...answers.problems.filter((p) => !problemList.find((o) => o.id === p)?.unknown), id];
    setAnswers((a) => ({ ...a, problems: next }));
    if (!isOn && option?.crisis) showCrisis();
  };

  const current: Record<number, { done: boolean; multi: boolean }> = {
    0: { done: answers.who !== null, multi: false },
    1: { done: answers.problems.length > 0, multi: true },
    2: { done: answers.duration !== null, multi: false },
    3: { done: answers.impact !== null, multi: false },
    4: { done: answers.format !== null, multi: false },
  };

  const onSubmit = (e: JSX.TargetedEvent<HTMLFormElement, Event>) => {
    e.preventDefault();
    const state = current[step];
    if (!state.done) {
      setError(state.multi ? quizUi.requiredMulti : quizUi.requiredSingle);
      return;
    }
    if (step === 1 && selfHarmChosen) {
      showCrisis();
      return;
    }
    goTo(step + 1, step + 1 === RESULT ? quizResult.eyebrow : quizUi.progress(step + 2, TOTAL));
  };

  const restart = () => {
    setAnswers(emptyAnswers);
    goTo(0, quizUi.progress(1, TOTAL));
  };

  const question = () => {
    const common = { error, headingRef: heading };
    switch (step) {
      case 0:
        return <QuizQuestion {...common} name="pentru-cine" type="single" title={audienceQuestion.title} options={audienceQuestion.options} selected={who ? [who] : []} onToggle={pickAudience} />;
      case 1:
        return <QuizQuestion {...common} name="dificultati" type="multi" title={problemsTitle[who ?? 'adult']} hint={quizUi.multiHint} options={problemList} selected={answers.problems} onToggle={toggleProblem} />;
      case 2:
        return <QuizQuestion {...common} name="durata" type="single" title={durationQuestion.title} options={durationQuestion.options} selected={answers.duration ? [answers.duration] : []} onToggle={(id) => pick('duration', id)} />;
      case 3:
        return <QuizQuestion {...common} name="impact" type="single" title={impactQuestion.title[who ?? 'adult']} options={impactQuestion.options} selected={answers.impact ? [answers.impact] : []} onToggle={(id) => pick('impact', id)} />;
      default:
        return <QuizQuestion {...common} name="format" type="single" title={formatQuestion.title} options={formatQuestion.options} selected={answers.format ? [answers.format] : []} onToggle={(id) => pick('format', id)} />;
    }
  };

  const view = crisis ? 'crisis' : step === RESULT ? 'result' : `q${step}`;

  return (
    <div data-testid="quiz" data-ready={ready ? 'true' : 'false'} className="relative overflow-hidden rounded-card rounded-tr-[4rem] border border-sage/30 bg-cream-light shadow-paper">
      <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-2 transition-colors duration-500 ${tabs[step]}`} />
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>

      <div className="px-5 pb-8 pt-10 sm:px-10 sm:pb-10 md:px-14 md:pb-14 md:pt-14">
        {step < RESULT && !crisis && (
          <div className="mb-8 flex items-center justify-between gap-6">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold uppercase tracking-[0.08em] text-forest-muted tabular-nums">{quizUi.progress(step + 1, TOTAL)}</p>
              <ol aria-hidden="true" className="mt-3 flex max-w-xs gap-1.5">
                {Array.from({ length: TOTAL }, (_, i) => (
                  <li key={i} className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${i <= step ? 'bg-fuchsia' : 'bg-sage/30'}`} />
                ))}
              </ol>
            </div>
            <span aria-hidden="true" className="font-display text-5xl italic leading-none text-accent tabular-nums">
              {String(step + 1).padStart(2, '0')}
            </span>
          </div>
        )}

        <div key={view} className={stepped ? 'quiz-step' : undefined}>
          {crisis ? (
            <QuizCrisis variant={crisisVariant} headingRef={heading} onBack={() => goTo(1, quizUi.progress(2, TOTAL))} />
          ) : step === RESULT && who ? (
            <QuizResult who={who} outcome={buildResult(answers, data)} data={data} onRestart={restart} headingRef={heading} />
          ) : (
            <form onSubmit={onSubmit} noValidate>
              <fieldset disabled={!ready} className="min-w-0">
                {question()}
                <div className="mt-10 flex flex-wrap-reverse items-center justify-between gap-x-6 gap-y-4 border-t border-sage/40 pt-6">
                  {step > 0 ? (
                    <button type="button" onClick={() => goTo(step - 1, quizUi.progress(step, TOTAL))} className="link-quiet">
                      <ArrowLeft aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
                      {quizUi.back}
                    </button>
                  ) : (
                    <span aria-hidden="true" />
                  )}
                  <button type="submit" disabled={!ready} className="btn-primary disabled:opacity-60">
                    {step === TOTAL - 1 ? quizUi.seeResult : quizUi.next}
                    <ArrowRight aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
                  </button>
                </div>
              </fieldset>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
