/**
 * Mărturii („Ce spun clienții”). GOL INTENȚIONAT: nu există încă mărturii reale.
 *
 * Fișier de DATE PURE (fără importuri): îl citește și scripts/check-config.mjs, din Node.
 * Componenta care le afișează nu randează nimic cât lista e goală.
 *
 * O mărturie se adaugă DOAR dacă (decizia D10, docs/redesign-port-decizii.md):
 *   - clientul și-a dat acordul în scris pentru textul exact și pentru semnătură;
 *   - e anonimizată (o inițială, o vârstă, o țară sau un oraș; nimic care identifică persoana);
 *   - nu promite rezultate și nu e „îmbunătățită” (Codul deontologic COPSI);
 *   - regula din Codul deontologic despre mărturii a fost verificată.
 * Abia apoi `reviewsApproved: true` în src/site.config.ts. Fără flag, build-ul pică.
 */
export interface Review {
  /** Cuvintele clientului, neschimbate ca sens. */
  readonly text: string;
  /** Anonimizat, ex. 'A., 34 de ani, Germania'. */
  readonly who: string;
  /** Serviciul, în cuvinte simple, ex. 'psihoterapie online'. */
  readonly context: string;
  /** Opțional, lună și an, ex. 'noiembrie 2026'. */
  readonly date?: string;
}

export const REVIEWS: readonly Review[] = [];
