import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
  schema: () =>
    z.object({
      title: z.string(),
      description: z.string().max(170, 'description ≤ 160 caractere recomandat (pt. meta + SERP)'),
      publishDate: z.coerce.date(),
      updatedDate: z.coerce.date().optional(),
      author: z.string().default('Roxana Elena Bădilă'),
      category: z.string(),
      tags: z.array(z.string()).default([]),
      cover: z.string().optional(),
      draft: z.boolean().default(false),
      /** Sursele articolului (D38: obligatorii la lansare; D48: completate). Goală = secțiunea „Surse” nu apare, iar
       *  pagina emite `blocker:articol-surse:<slug>`. Cu surse: lista apare, marcată `draft:articol-surse:<slug>`.
       *  Format (D48): titlu, editor sau autori, an, link. `year` și `url` lipsesc când nu au fost confirmate. */
      sources: z
        .array(
          z.object({
            title: z.string(),
            /** Editorul (instituția) sau autorii. */
            by: z.string(),
            year: z.union([z.number(), z.string()]).optional(),
            /** Revista, volumul, paginile; sau precizări (ex. numărul ghidului). */
            details: z.string().optional(),
            /** Doar un link verificat (status 200 sau redirect valid). */
            url: z.string().url().optional(),
            /** Link-ul vine din config (sursă unică, D51), ex. `lawUrl` = `professional.lawUrl`. Exclude `url`. */
            urlFrom: z.enum(['lawUrl']).optional(),
          })
        )
        .default([]),
      faq: z
        .array(
          z.object({
            q: z.string(),
            a: z.string(),
            /** ID-ul markerului de aprobare, pentru o întrebare cu text de aprobat (ex. o corectură). */
            draft: z.string().optional(),
          })
        )
        .optional(),
    }),
});

// Cartonașele de pe homepage: src/content/cartonase.ts (din redesign v3), nu mai sunt o colecție.


export const collections = { blog };
