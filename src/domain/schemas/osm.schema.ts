import { z } from 'zod';

/**
 * Surový OSM element z Overpass API
 */
const osmNodeSchema = z.object({
  type: z.literal('node'),
  id: z.number(),
  lat: z.number(),
  lon: z.number(),
  tags: z.record(z.string()).optional().default({}),
});

const osmWaySchema = z.object({
  type: z.literal('way'),
  id: z.number(),
  nodes: z.array(z.number()),
  geometry: z
    .array(z.object({ lat: z.number(), lon: z.number() }))
    .optional()
    .default([]),
  tags: z.record(z.string()).optional().default({}),
});

export const osmElementSchema = z.discriminatedUnion('type', [
  osmNodeSchema,
  osmWaySchema,
]);

/**
 * Odpověď Overpass API
 */
export const overpassResponseSchema = z.object({
  version: z.number().optional(),
  generator: z.string().optional(),
  elements: z.array(osmElementSchema),
});

export type OsmNode = z.infer<typeof osmNodeSchema>;
export type OsmWay = z.infer<typeof osmWaySchema>;
export type OsmElement = z.infer<typeof osmElementSchema>;
export type OverpassResponse = z.infer<typeof overpassResponseSchema>;
