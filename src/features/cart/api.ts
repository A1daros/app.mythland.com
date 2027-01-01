import { apiRequest } from '@/shared/api'
import { cartQuoteSchema } from './schemas'
import type { CartItem } from './store'

export type CartQuoteRequest = { items: CartItem[] }

export const getCartQuote = async (items: CartItem[], signal?: AbortSignal) => {
  const quote = await apiRequest('/cart/quote', cartQuoteSchema, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ items } satisfies CartQuoteRequest),
    signal,
  })

  // Without its line an item would vanish from the page but stay in the cart and in the order.
  const isQuoted = (item: CartItem) =>
    quote.lines.some(
      (line) => line.figurineId === item.figurineId && line.variantId === item.variantId,
    )
  if (!items.every(isQuoted)) throw new Error('The cart quote has no line for some items')

  return quote
}
