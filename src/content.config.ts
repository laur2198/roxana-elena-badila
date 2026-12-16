import { defineCollection, z } from 'astro:content';
import { glob, file } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
  schema: ({ image }) =>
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

/**
 * Cartonașele de pe homepage („Trage un cartonaș.”). Nume intern: cutia cu
 * emoții — NU apare în textul public. Ordinea din grilă vine din `ordine` (01–05);
 * cartonașul deschis la încărcare e cel cu `deschis: true` („Dor de casă”). Toate textele sunt provizorii (`placeholder: true`):
 * componenta emite marker-ul de placeholder pentru fiecare.
 */
const emotii = defineCollection({
  loader: file('src/content/emotii.json'),
  schema: z.object({
    id: z.string(),
    ordine: z.number().int(),
    /** Cartonașul deschis la încărcare (cel mult unul). Ordinea din grilă rămâne `ordine`. */
    deschis: z.boolean().default(false),
    numar: z.string(),
    titlu: z.string(),
    gand: z.string(),
    link: z.string(),
    placeholder: z.boolean(),
  }),
});

export const collections = { blog, emotii };
