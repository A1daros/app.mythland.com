import type { CartItem, CartLine, CartQuote } from '@/features/cart'
import { figurines } from './data/figurines'
import { findFigurineDetails } from './figurineDetails'

const quoteLine = ({ figurineId, variantId, quantity }: CartItem): CartLine => {
  const summary = figurines.find(({ id }) => id === figurineId)
  const figurine = summary && findFigurineDetails(summary.slug)
  const variant = figurine?.variants.find(({ id }) => id === variantId)

  if (!figurine || !variant) {
    return {
      status: 'unavailable',
      figurineId,
      variantId,
      slug: figurine?.slug ?? null,
      name: figurine?.name ?? 'Фігурка',
      options: [],
      image: figurine?.images[0] ?? { url: '/favicon.svg', alt: 'Фігурка, знята з продажу' },
    }
  }

  const { amount, oldAmount } = variant.price
  return {
    status: 'available',
    figurineId,
    variantId,
    slug: figurine.slug,
    name: figurine.name,
    options: figurine.options.flatMap(({ name, values }) =>
      values.filter(({ value }) => value === variant.options[name]).map(({ label }) => label),
    ),
    image: figurine.images[0],
    availability: variant.availability,
    unitPrice: amount,
    total: {
      amount: amount * quantity,
      oldAmount: oldAmount === null ? null : oldAmount * quantity,
    },
  }
}

export const quoteCart = (items: CartItem[]): CartQuote => {
  const lines = items.map(quoteLine)
  const sold = lines.filter((line) => line.status === 'available')
  const total = sold.reduce((sum, line) => sum + line.total.amount, 0)
  const subtotal = sold.reduce((sum, line) => sum + (line.total.oldAmount ?? line.total.amount), 0)

  return {
    lines,
    summary: {
      quantity: items.reduce(
        (sum, { quantity }, index) => (lines[index].status === 'available' ? sum + quantity : sum),
        0,
      ),
      subtotal,
      discount: subtotal - total,
      total,
    },
  }
}
