import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getCartQuote } from '../api'
import type { CartItem } from '../store'

export const cartKeys = {
  all: ['cart'] as const,
  quote: (items: CartItem[]) => [...cartKeys.all, 'quote', items] as const,
}

// A POST that only reads: the API prices the cart and stores nothing. The previous quote stays
// on screen while a new one loads (isPlaceholderData), and quick clicks cancel outdated requests.
export const useCartQuote = (items: CartItem[]) =>
  useQuery({
    queryKey: cartKeys.quote(items),
    queryFn: ({ signal }) => getCartQuote(items, signal),
    enabled: items.length > 0,
    placeholderData: keepPreviousData,
  })
