import { describe, expect, it } from 'vitest'
import { figurineDetailsSchema } from '@/features/catalog'
import { figurines } from './data/figurines'
import { findFigurineDetails } from './figurineDetails'

describe('findFigurineDetails (mock API)', () => {
  it.each(figurines)(
    'matches the catalog card of $slug',
    ({ slug, priceFrom, defaultVariantId }) => {
      const details = figurineDetailsSchema.parse(findFigurineDetails(slug))
      const cheapest = details.variants.toSorted((a, b) => a.price.amount - b.price.amount)[0]

      expect(cheapest.price).toEqual(priceFrom)
      expect(cheapest.id).toBe(defaultVariantId)
    },
  )

  it('does not sell the tallest size painted', () => {
    const variants = findFigurineDetails('zeus-thunderer')!.variants.map(({ options }) => options)

    expect(variants).toContainEqual({ height: '20', finish: 'painted' })
    expect(variants).toContainEqual({ height: '30', finish: 'unpainted' })
    expect(variants).not.toContainEqual({ height: '30', finish: 'painted' })
  })

  it('returns nothing for an unknown slug', () => {
    expect(findFigurineDetails('nobody')).toBeUndefined()
  })
})
