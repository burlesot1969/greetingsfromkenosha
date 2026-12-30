import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const stops = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/stops' }),
  schema: z.object({
    id: z.string(),
    slug: z.string(),
    type: z.enum(['field-journal', 'waypoint']).default('field-journal'),
    title: z.string(),
    address: z.string(),
    lat: z.number(),
    lng: z.number(),
    edition: z.string().default(''),
    editionNum: z.number().nullable().default(null),
    trackingCode: z.string().optional().default(''),
    imageUrl: z.string().default(''),
    summary: z.string(),
    link: z.string().url().or(z.literal('')).default(''),
    year: z.string().default('Historic'),
    artist: z.string().default('Todd Burleson'),
    tags: z.array(z.string()).default([]),
    trails: z.array(z.string()).default([]),
    featureUrl: z.string().optional(),
    featureTitle: z.string().optional(),
    isStockist: z.boolean().optional().default(false),
    isDefault: z.boolean().default(true),
    dateAdded: z.string().optional()
  })
});

export const collections = { stops };
