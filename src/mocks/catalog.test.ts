import { describe, expect, it } from 'vitest'
import { queryFigurines } from './catalog'

const query = (search: string) => queryFigurines(new URLSearchParams(search))
const slugs = (search: string) => query(search).items.map((item) => item.slug)
const counts = (options: { value: string; count: number }[]) =>
  Object.fromEntries(options.map(({ value, count }) => [value, count]))

describe('queryFigurines (mock API)', () => {
  it('returns the first page of all figurines, newest first', () => {
    const result = query('')

    expect(result.total).toBe(12)
    expect(result.page).toBe(1)
    expect(result.limit).toBe(12)
    expect(result.items.slice(0, 2).map((item) => item.slug)).toEqual(['zeus-thunderer', 'athena'])
  })

  it('joins values of one filter with OR and different filters with AND', () => {
    expect(slugs('pantheon=greek&pantheon=norse&type=goddess')).toEqual(['athena', 'freya'])
  })

  it('matches a size bucket when any size of the figurine falls into it', () => {
    const large = slugs('size=large')

    expect(large).toContain('zeus-thunderer')
    expect(large).not.toContain('athena')
    expect(slugs('size=small')).toContain('zeus-thunderer')
  })

  it('keeps only figurines in stock', () => {
    const result = query('inStock=true')

    expect(result.items.every((item) => item.availability === 'in_stock')).toBe(true)
    expect(result.total).toBe(7)
  })

  it('sorts by price in both directions', () => {
    const ascending = query('sort=price-asc').items.map((item) => item.priceFrom.amount)
    const descending = query('sort=price-desc').items.map((item) => item.priceFrom.amount)

    expect(ascending).toEqual(ascending.toSorted((a, b) => a - b))
    expect(descending).toEqual(ascending.toReversed())
  })

  it('splits results into pages', () => {
    const result = query('limit=5&page=3')

    expect(result.items).toHaveLength(2)
    expect(result.total).toBe(12)
    expect(result.page).toBe(3)
  })

  it('falls back to defaults for invalid page and limit', () => {
    const result = query('limit=abc&page=-1')

    expect(result.page).toBe(1)
    expect(result.limit).toBe(12)
  })

  it('counts facet options against the other filters only', () => {
    const { facets } = query('pantheon=greek&type=god')

    expect(counts(facets.pantheon)).toEqual({ greek: 2, norse: 3, egyptian: 2 })
    expect(counts(facets.type)).toEqual({ god: 2, goddess: 1, hero: 2, heroine: 0 })
    expect(counts(facets.size)).toEqual({ small: 1, medium: 2, large: 2 })
  })
})
