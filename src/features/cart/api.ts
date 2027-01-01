import { apiRequest } from '@/shared/api'
import { cartQuoteSchema } from './schemas'
import type { CartItem } from './store'

export type CartQuoteRequest = { items: CartItem[] }

export const getCartQuote = (items: CartItem[], signal?: AbortSignal) =>
  apiRequest('/cart/quote', cartQuoteSchema, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ items } satisfies CartQuoteRequest),
    signal,
  })
