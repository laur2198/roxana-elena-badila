/**
 * Sursa unică pentru „este build de producție?”. Folosit de:
 *   - scripts/check-placeholders.mjs (placeholderele blochează doar în producție)
 *   - src/pages/dev/site/ și dev/componente/ (paginile /dev/ nu se generează în producție)
 *
 * Producție = oricare dintre:
 *   CF_PAGES_BRANCH=main                     Cloudflare Pages, branch-ul de producție
 *   GITHUB_ACTIONS=true + workflow de deploy  .github/workflows/deploy.yml (push pe main
 *                                            și rulare manuală; joburile rulează doar
 *                                            pentru refs/heads/main)
 *   PRODUCTION_BUILD=1                       forțat manual
 *
 * Fișier .mjs fără dependențe: se poate importa și din Node, și din Astro.
 */
export function isProductionBuild(env = process.env) {
  return (
    env.CF_PAGES_BRANCH === 'main' ||
    (env.GITHUB_ACTIONS === 'true' && /deploy/i.test(env.GITHUB_WORKFLOW || '')) ||
    env.PRODUCTION_BUILD === '1'
  );
}

/** Motivul, pentru mesaje de build. */
export function buildReason(env = process.env) {
  if (env.CF_PAGES_BRANCH === 'main') return 'CF_PAGES_BRANCH=main';
  if (env.GITHUB_ACTIONS === 'true' && /deploy/i.test(env.GITHUB_WORKFLOW || '')) return `GitHub Actions: ${env.GITHUB_WORKFLOW} (${env.GITHUB_REF_NAME || '?'})`;
  if (env.PRODUCTION_BUILD === '1') return 'PRODUCTION_BUILD=1';
  return `local / preview${env.CF_PAGES_BRANCH ? ` (CF_PAGES_BRANCH=${env.CF_PAGES_BRANCH})` : env.GITHUB_REF_NAME ? ` (${env.GITHUB_REF_NAME})` : ''}`;
}
