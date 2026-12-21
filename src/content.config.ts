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
      /** Sursele articolului (D38: obligatorii la lansare). Goală = secțiunea „Surse” nu apare, iar pagina emite
       *  `blocker:articol-surse:<slug>` (producția rămâne oprită). */
      sources: z.array(z.string()).default([]),
      faq: z
        .array(
          z.object({
            q: z.string(),
            a: z.string(),
          })
        )
        .optional(),
    }),
});

// Cartonașele de pe homepage: src/content/cartonase.ts (din redesign v3), nu mai sunt o colecție.


export const collections = { blog };
