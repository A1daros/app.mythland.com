import { z } from 'zod'

// Same values as in the catalog feature. They are repeated here because the catalog imports
// the cart (the "add to cart" button), so importing its schemas back would be a runtime cycle.
const availabilitySchema = z.enum(['in_stock', 'made_to_order'])

const amountSchema = z.number().nonnegative()

const cartLineBaseSchema = z.object({
  figurineId: z.string(),
  variantId: z.string(),
  name: z.string(),
  // Labels of the chosen options: ['15 см', 'Нефарбована'].
  options: z.array(z.string()),
  image: z.object({ url: z.string(), alt: z.string() }),
})

// The API returns a line for every requested item, also for one that is no longer sold.
export const cartLineSchema = z.discriminatedUnion('status', [
  cartLineBaseSchema.extend({
    status: z.literal('available'),
    slug: z.string(),
    availability: availabilitySchema,
    unitPrice: amountSchema,
    total: z.object({ amount: amountSchema, oldAmount: amountSchema.nullable() }),
  }),
  cartLineBaseSchema.extend({
    status: z.literal('unavailable'),
    // null when the whole figurine is gone, not only this variant.
    slug: z.string().nullable(),
  }),
])

// Unavailable lines are not part of the summary.
export const cartSummarySchema = z.object({
  quantity: z.number().int().nonnegative(),
  subtotal: amountSchema,
  discount: amountSchema,
  total: amountSchema,
})

export const cartQuoteSchema = z.object({
  lines: z.array(cartLineSchema),
  summary: cartSummarySchema,
})

export type CartLine = z.infer<typeof cartLineSchema>
export type CartSummary = z.infer<typeof cartSummarySchema>
export type CartQuote = z.infer<typeof cartQuoteSchema>
