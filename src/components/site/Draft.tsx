/**
 * Markerul unui text provizoriu, din componentele Preact (Preact nu poate scrie comentarii HTML).
 * Aceeași pereche ca src/components/Provizoriu.astro, prin două elemente <template> inerte:
 *
 *   <template data-pz="id">[[PROVIZORIU: id]]</template> … <template data-pz-end="id"></template>
 *
 * Garda (check-placeholders) găsește `[[PROVIZORIU: …]]` în HTML-ul brut; conținutul unui <template> nu se
 * afișează și nu face parte din textul paginii. Fără `id`, componenta randează doar conținutul.
 */
import type { ComponentChildren } from 'preact';

const safe = (id: string) => id.replace(/[\]\n]/g, ' ');

export function Draft({ id, children }: { id?: string | null; children?: ComponentChildren }) {
  if (!id) return <>{children}</>;
  return (
    <>
      <template data-pz={safe(id)} dangerouslySetInnerHTML={{ __html: `[[PROVIZORIU: ${safe(id)}]]` }} />
      {children}
      <template data-pz-end={safe(id)} />
    </>
  );
}
