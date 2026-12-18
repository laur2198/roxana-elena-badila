/**
 * Invitația de final („Hai să facem primul pas împreună”) pe un panou roz pal, cu un mic teanc de
 * cartonașe decorative. Portat din redesign v2 (CtaBlock.tsx): textele implicite sunt cele din
 * components/ContactCta.astro; evantaiul de cartonașe pe clase fixe (fără style=, CSP).
 */
import { CTA_LABEL } from '../../site.config';
import { ButtonLink } from './ButtonLink';
import { Eyebrow } from './Eyebrow';
import { Words } from './Words';

interface CtaBlockProps {
  /** `false` ascunde eyebrow-ul (homepage-ul nu are eyebrow-uri). */
  eyebrow?: string | false;
  title?: string;
  text?: string;
  id?: string;
}

// Cinci cartonașe: deplasare 0–40 px și rotație −10°…10°, în jurul unui punct de sub teanc.
const CARDS = [
  'bg-sage-light rotate-[-10deg]',
  'bg-cream-light translate-x-[10px] rotate-[-5deg]',
  'bg-sage-light translate-x-[20px]',
  'bg-cream-light translate-x-[30px] rotate-[5deg]',
  'bg-cream-light translate-x-[40px] rotate-[10deg]',
];

export function CtaBlock({
  eyebrow = 'Contact',
  title = 'Hai să facem primul pas împreună',
  text = 'Poți începe cu o întrebare, cu nevoia de a clarifica ceva sau direct cu o programare. Îți răspund cât pot de repede.',
  id = 'cta-block-title',
}: CtaBlockProps) {
  return (
    <section aria-labelledby={id} className="shell mt-24 md:mt-32">
      <div data-reveal className="relative overflow-hidden rounded-[1.5rem] bg-blush px-6 py-14 sm:px-12 md:rounded-tr-[12rem] md:px-16 md:py-20">
        <div className="relative z-10 max-w-2xl">
          {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
          <h2 id={id} className="mt-5 text-display-md">
            <Words text={title} />
          </h2>
          <p className="body-copy mt-5 text-forest-soft">{text}</p>
          <div className="mt-9">
            <ButtonLink href="/contact">{CTA_LABEL}</ButtonLink>
          </div>
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-10 right-8 hidden h-64 w-56 md:block lg:right-20">
          {CARDS.map((c, i) => (
            <span key={i} className={`absolute bottom-0 left-0 h-56 w-44 origin-[50%_120%] overflow-hidden rounded-2xl border border-forest/10 shadow-paper ${c}`}>
              {i === CARDS.length - 1 && <span className="absolute -right-8 -top-8 h-20 w-20 rounded-full border border-sage" />}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
