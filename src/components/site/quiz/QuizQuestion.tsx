/**
 * O întrebare a chestionarului, ca fieldset: legenda ține titlul care primește focusul la fiecare pas nou.
 * Portat din redesign v3 (sections/quiz/QuizQuestion.tsx). `single` = rânduri radio (săgețile mută între ele),
 * `multi` = etichete checkbox. Input-ul real e ascuns vizual; eticheta poartă aspectul, starea și inelul de focus.
 */
import { Check, Plus } from 'lucide-react';
import type { Ref } from 'preact';
import type { QuizChoice } from '../../../content/chestionar';

interface QuizQuestionProps<T extends string> {
  name: string;
  title: string;
  hint?: string;
  type: 'single' | 'multi';
  options: QuizChoice<T>[];
  selected: string[];
  onToggle: (id: T) => void;
  error: string | null;
  headingRef: Ref<HTMLHeadingElement>;
}

const focusRing = 'has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-fuchsia-deep';
const checkedLook = 'has-[:checked]:border-fuchsia-deep has-[:checked]:bg-blush';

export function QuizQuestion<T extends string>({ name, title, hint, type, options, selected, onToggle, error, headingRef }: QuizQuestionProps<T>) {
  const errorId = `${name}-error`;
  const hintId = `${name}-hint`;
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined;

  return (
    <fieldset aria-describedby={describedBy}>
      <legend className="w-full">
        <h2 ref={headingRef} tabIndex={-1} className="max-w-[24ch] text-display-md">
          {title}
        </h2>
      </legend>
      {hint && (
        <p id={hintId} className="mt-3 text-lg text-forest-soft">
          {hint}
        </p>
      )}

      {type === 'single' ? (
        <div className="mt-8 grid gap-3">
          {options.map((o) => {
            const checked = selected.includes(o.id);
            return (
              <label
                key={o.id}
                className={`relative flex min-h-[3.5rem] cursor-pointer items-center gap-4 rounded-2xl border border-sage/50 bg-cream-light px-5 py-3.5 text-lg leading-snug text-forest transition-colors duration-200 hover:border-sage-deep hover:bg-sage-light/50 ${checkedLook} ${focusRing}`}
              >
                <input type="radio" name={name} value={o.id} checked={checked} onChange={() => onToggle(o.id)} className="sr-only" />
                <span aria-hidden="true" className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${checked ? 'border-fuchsia-deep' : 'border-sage-deep'}`}>
                  {checked && <span className="h-2.5 w-2.5 rounded-full bg-fuchsia-deep" />}
                </span>
                <span>{o.label}</span>
              </label>
            );
          })}
        </div>
      ) : (
        <div className="mt-8 flex flex-wrap gap-3">
          {options.map((o) => {
            const checked = selected.includes(o.id);
            const Icon = checked ? Check : Plus;
            return (
              <label
                key={o.id}
                className={`relative inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-sage/50 bg-cream-light py-2 pl-3.5 pr-4 text-lg leading-snug text-forest transition-colors duration-200 hover:border-sage-deep hover:bg-sage-light/50 ${checkedLook} ${focusRing}`}
              >
                <input type="checkbox" name={name} value={o.id} checked={checked} onChange={() => onToggle(o.id)} className="sr-only" />
                <Icon aria-hidden="true" className={`h-4 w-4 shrink-0 ${checked ? 'text-fuchsia-deep' : 'text-forest-muted'}`} strokeWidth={2} />
                <span>{o.label}</span>
              </label>
            );
          })}
        </div>
      )}

      {error && (
        <p id={errorId} role="alert" className="mt-5 text-lg text-danger">
          {error}
        </p>
      )}
    </fieldset>
  );
}
