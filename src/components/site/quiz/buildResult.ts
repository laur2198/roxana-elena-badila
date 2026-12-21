/**
 * Rezultatul chestionarului, calculat din răspunsuri. Portat din redesign v3 (sections/quiz/buildResult.ts).
 * Diferența: serviciile, cartonașele și dovezile CBT nu se importă aici (ar intra întregi în bundle), ci vin ca
 * proiecții minime din pagină (`QuizData`, construit în src/pages/chestionar.astro). D2.
 */
import {
  EVALUATION_SLUG,
  problemOptions,
  quizResult,
  servicesByAudience,
  type Audience,
  type DurationId,
  type FormatId,
  type ImpactId,
  type ProblemOption,
} from '../../../content/chestionar';
import type { Format } from '../ServiceFormat';

/** Un serviciu, cât arată rezultatul din el: titlul scurt, textul cardului și formatul. */
export interface QuizService {
  slug: string;
  title: string;
  text: string | null;
  format: Format[];
}

/** Un cartonaș, cât arată „Un prim pas” din el. */
export interface QuizCardStep {
  id: string;
  title: string;
  firstStep: { approach: string; text: string };
  safetyNote?: string;
}

export interface QuizEvidenceGroup {
  title: string;
  lead: string | null;
  items: string[];
}

/** Tot ce primește insula din afara textelor chestionarului. Nimic personal, nimic din răspunsuri. */
export interface QuizData {
  services: QuizService[];
  cards: QuizCardStep[];
  cardsDisclaimer: string;
  evidence: { groups: QuizEvidenceGroup[]; footnote: string };
  ctaLabel: string;
}

/** Ce a ales vizitatorul. Doar în starea insulei: nu se trimite și nu se salvează nicăieri. */
export interface QuizAnswers {
  who: Audience | null;
  problems: string[];
  duration: DurationId | null;
  impact: ImpactId | null;
  format: FormatId | null;
}

export const emptyAnswers: QuizAnswers = { who: null, problems: [], duration: null, impact: null, format: null };

export interface QuizOutcome {
  chosen: ProblemOption[];
  unknown: boolean;
  /** Denumirile din cbt.ts („Anxietate”, „Insomnie”…), fără repetări. */
  evidenceItems: string[];
  /** Frazele de început ale grupurilor din cbt.ts (training pentru părinți). */
  evidenceLeads: string[];
  services: QuizService[];
  evaluation: { service: QuizService; notes: string[] } | null;
  card: QuizCardStep | null;
  formatNote: string | null;
  situation: string[];
}

/** Opțiunile bifate la pasul 2, în ordinea listei. */
export function chosenProblems(answers: QuizAnswers): ProblemOption[] {
  if (!answers.who) return [];
  return problemOptions[answers.who].filter((o) => answers.problems.includes(o.id));
}

function addOnce<T>(list: T[], value: T) {
  if (!list.includes(value)) list.push(value);
}

export function buildResult(answers: QuizAnswers, data: QuizData): QuizOutcome {
  const who = answers.who ?? 'adult';
  const chosen = chosenProblems(answers);
  const findService = (slug: string) => data.services.find((s) => s.slug === slug);

  // Doar ce mai afirmă cbt.ts: o denumire redenumită sau scoasă acolo dispare și de aici.
  const evidenceItems: string[] = [];
  const evidenceLeads: string[] = [];
  for (const ref of chosen.flatMap((o) => o.evidence ?? [])) {
    const group = data.evidence.groups.find((g) => g.title === ref.group);
    if (!group) continue;
    if (ref.item) {
      if (group.items.includes(ref.item)) addOnce(evidenceItems, ref.item);
    } else if (group.lead) {
      addOnce(evidenceLeads, group.lead);
    }
  }

  const slugs = [...servicesByAudience[who]];
  for (const o of chosen) for (const slug of o.services ?? []) addOnce(slugs, slug);
  const services = slugs.map(findService).filter((s): s is QuizService => s !== undefined);

  const evaluationNotes = chosen.flatMap((o) => (o.evaluationNote ? [o.evaluationNote] : []));
  const evaluationService = findService(EVALUATION_SLUG);
  const evaluation = evaluationNotes.length > 0 && evaluationService ? { service: evaluationService, notes: evaluationNotes } : null;

  const cardId = chosen.find((o) => o.card)?.card;
  const card = data.cards.find((c) => c.id === cardId) ?? null;

  const formatGroup = who === 'copil' || who === 'adolescent' ? 'copii' : who;
  const formatNote = answers.format ? quizResult.format[formatGroup][answers.format] : null;

  const situation = [
    answers.duration ? quizResult.duration[answers.duration] : null,
    answers.impact ? quizResult.impact[answers.impact] : null,
  ].filter((line): line is string => line !== null);

  return { chosen, unknown: chosen.some((o) => o.unknown), evidenceItems, evidenceLeads, services, evaluation, card, formatNote, situation };
}
