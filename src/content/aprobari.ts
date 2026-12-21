/**
 * Textele blocajelor (`blocker:<subiect>`): faptele de confirmat, nu formulări. Un blocaj apare pe toate paginile
 * pe care se afirmă faptul, cu ACELAȘI text (scripts/build-aprobari.mjs verifică). Date pure, fără importuri.
 */
export const BLOCKERS = {
  'blocker:evaluare-contrasemnatura':
    'Fișa sau raportul de evaluare psihologică au nevoie de contrasemnătura supervizorului? De confirmat cu supervizorul sau cu filiala COPSI înainte de a oferi rapoarte (CONTENT_NOTES, punctul deschis 6).',
  'blocker:credentiala-consilier-scolar':
    'Credențiala „Profesor Consilier Școlar — de doi ani, cu copii și părinți”: formularea exactă și durata, de confirmat de Roxana (regula 8). Apare pe /despre/ și pe pagina pentru copii și adolescenți. Nu intră în JSON-LD.',
  'blocker:tarife:plata':
    'Metoda de plată (rândul „Plată” de pe /tarife/): doar numele metodei, ex. „transfer bancar” sau „card”, de confirmat de Roxana. Coordonatele de plată nu apar niciodată pe site sau în repo (regula 3): se trimit privat, în e-mailul de confirmare.',
} as const;

export type BlockerId = keyof typeof BLOCKERS;
