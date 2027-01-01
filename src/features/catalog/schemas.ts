import { z } from 'zod'

// discountPercent comes from the API with the prices: the frontend never calculates discounts.
export const priceSchema = z.object({
  amount: z.number().nonnegative(),
  oldAmount: z.number().nonnegative().nullable(),
  discountPercent: z.number().int().positive().nullable(),
})

export const availabilitySchema = z.enum(['in_stock', 'made_to_order'])

export const heightRangeSchema = z.object({
  from: z.number().positive(),
  to: z.number().positive(),
})

const imageSchema = z.object({ url: z.string(), alt: z.string() })

export const figurineSummarySchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  pantheon: z.string(),
  characterType: z.string(),
  priceFrom: priceSchema,
  // The variant that priceFrom belongs to: the card adds it to the cart.
  defaultVariantId: z.string(),
  heightCm: heightRangeSchema,
  availability: availabilitySchema,
  image: imageSchema,
})

// What the buyer chooses (height, finish, …). The list comes from the API, so a new option such as
// material needs no schema change.
export const figurineOptionSchema = z.object({
  name: z.string(),
  label: z.string(),
  values: z.array(z.object({ value: z.string(), label: z.string() })).min(1),
})

// options: one value per figurine option, { height: '15', finish: 'painted' }.
export const figurineVariantSchema = z.object({
  id: z.string(),
  options: z.record(z.string(), z.string()),
  price: priceSchema,
  availability: availabilitySchema,
})

export const figurineCharacterSchema = z.object({
  slug: z.string(),
  name: z.string(),
  // "Читати історію Зевса": Ukrainian case forms cannot be derived from the name reliably.
  nameGenitive: z.string(),
  title: z.string(),
  summary: z.string(),
})

export const figurineDetailsSchema = z
  .object({
    id: z.string(),
    slug: z.string(),
    name: z.string(),
    pantheon: z.string(),
    characterType: z.string(),
    tagline: z.string(),
    description: z.array(z.string()),
    images: z.array(imageSchema).min(1),
    options: z.array(figurineOptionSchema),
    // Combinations that are not sold are simply missing.
    variants: z.array(figurineVariantSchema).min(1),
    character: figurineCharacterSchema,
  })
  .refine(
    ({ options, variants }) =>
      variants.every((variant) =>
        options.every(({ name, values }) =>
          values.some(({ value }) => value === variant.options[name]),
        ),
      ),
    { path: ['variants'], error: 'Every variant needs a known value for each option' },
  )

export const figurineSortSchema = z.enum(['new', 'price-asc', 'price-desc'])

// Filter values are slugs that the API lists in its facets, so the frontend does not hard-code them.
export const figurineQuerySchema = z.object({
  id: z.array(z.string()).optional(),
  pantheon: z.array(z.string()).optional(),
  type: z.array(z.string()).optional(),
  size: z.array(z.string()).optional(),
  inStock: z.boolean().optional(),
  sort: figurineSortSchema.optional(),
  page: z.number().int().positive().optional(),
  limit: z.number().int().positive().optional(),
})

// count: how many figurines match this option together with the filters of the other groups.
export const facetOptionSchema = z.object({
  value: z.string(),
  label: z.string(),
  count: z.number().int().nonnegative(),
})

export const figurineFacetsSchema = z.object({
  pantheon: z.array(facetOptionSchema),
  type: z.array(facetOptionSchema),
  size: z.array(facetOptionSchema),
})

export const figurineListSchema = z.object({
  items: z.array(figurineSummarySchema),
  total: z.number().int().nonnegative(),
  page: z.number().int().positive(),
  limit: z.number().int().positive(),
  facets: figurineFacetsSchema,
})

export type Price = z.infer<typeof priceSchema>
export type Availability = z.infer<typeof availabilitySchema>
export type HeightRange = z.infer<typeof heightRangeSchema>
export type FigurineSummary = z.infer<typeof figurineSummarySchema>
export type FigurineOption = z.infer<typeof figurineOptionSchema>
export type FigurineVariant = z.infer<typeof figurineVariantSchema>
export type FigurineCharacter = z.infer<typeof figurineCharacterSchema>
export type FigurineDetails = z.infer<typeof figurineDetailsSchema>
export type FigurineSort = z.infer<typeof figurineSortSchema>
export type FigurineQuery = z.infer<typeof figurineQuerySchema>
export type FacetOption = z.infer<typeof facetOptionSchema>
export type FigurineFacets = z.infer<typeof figurineFacetsSchema>
export type FigurineList = z.infer<typeof figurineListSchema>
