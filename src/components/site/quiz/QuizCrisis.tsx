/**
 * Panoul de criză: apare imediat ce e bifată opțiunea „gânduri de a-mi face rău”. Calm, vizibil, 112 primul.
 * Chestionarul nu merge mai departe spre rezultat de aici; vizitatorul poate scrie Roxanei sau se poate întoarce.
 * Portat din redesign v3 (sections/quiz/QuizCrisis.tsx). D3: fără telefonul Roxanei (fără PhoneLink).
 * D4/D40: varianta `child` pentru copiii sub 13 ani.
 */
import { ArrowLeft, HeartHandshake, Phone } from 'lucide-react';
import type { Ref } from 'preact';
import { quizCrisis, type CrisisVariant } from '../../../content/chestionar';
import { ButtonLink } from '../ButtonLink';

interface QuizCrisisProps {
  variant: CrisisVariant;
  onBack: () => void;
  headingRef: Ref<HTMLHeadingElement>;
}

export function QuizCrisis({ variant, onBack, headingRef }: QuizCrisisProps) {
  const text = quizCrisis[variant];
  return (
    <div data-testid="quiz-crisis" data-variant={variant} className="-mx-1 rounded-[1.25rem] border border-blush bg-blush-50 px-5 py-7 sm:mx-0 sm:p-10">
      <span aria-hidden="true" className="grid h-12 w-12 place-items-center rounded-full bg-blush text-fuchsia-deep">
        <HeartHandshake className="h-6 w-6" strokeWidth={1.6} />
      </span>
      <h2 ref={headingRef} tabIndex={-1} className="mt-6 max-w-[22ch] text-display-md">
        {text.title}
      </h2>
      <div className="mt-6 max-w-[62ch] space-y-4 text-lg leading-relaxed text-forest-soft">
        {text.paragraphs.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
        <a href={quizCrisis.call.href} className="btn-primary">
          <Phone aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
          {quizCrisis.call.label}
        </a>
      </div>

      <div className="mt-10 border-t border-blush pt-6">
        <p className="max-w-[62ch] text-lg leading-relaxed text-forest-soft">{quizCrisis.contactText}</p>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <ButtonLink href={quizCrisis.contactLink.to} variant="quiet">
            {quizCrisis.contactLink.label}
          </ButtonLink>
          <button type="button" onClick={onBack} className="link-quiet text-forest-soft decoration-forest/30">
            <ArrowLeft aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
            {quizCrisis.back}
          </button>
        </div>
      </div>
    </div>
  );
}
