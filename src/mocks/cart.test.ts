import { describe, expect, it } from 'vitest'
import { cartQuoteSchema } from '@/features/cart'
import { quoteCart } from './cart'

describe('quoteCart (mock API)', () => {
  it('prices the items and sums up the discount', () => {
    const quote = cartQuoteSchema.parse(
      quoteCart([
        { figurineId: 'fig-1', variantId: 'fig-1-15-unpainted', quantity: 2 },
        { figurineId: 'fig-2', variantId: 'fig-2-20-painted', quantity: 1 },
      ]),
    )

    expect(quote.lines).toMatchObject([
      {
        options: ['15 см', 'Нефарбована'],
        unitPrice: 1450,
        total: { amount: 2900, oldAmount: 3400 },
      },
      { options: ['20 см', 'Розфарбована вручну'], total: { amount: 2300, oldAmount: null } },
    ])
    expect(quote.summary).toEqual({ quantity: 3, subtotal: 5700, discount: 500, total: 5200 })
  })

  it('keeps unsold items as lines but leaves them out of the summary', () => {
    const quote = cartQuoteSchema.parse(
      quoteCart([
        { figurineId: 'fig-1', variantId: 'retired', quantity: 2 },
        { figurineId: 'nobody', variantId: 'retired', quantity: 1 },
      ]),
    )

    expect(quote.lines).toMatchObject([
      { status: 'unavailable', slug: 'zeus-thunderer', name: 'Зевс Громовержець' },
      { status: 'unavailable', slug: null },
    ])
    expect(quote.summary).toEqual({ quantity: 0, subtotal: 0, discount: 0, total: 0 })
  })
})
