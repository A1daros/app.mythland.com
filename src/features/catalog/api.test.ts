import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { ZodError } from 'zod'
import { queryFigurines } from '@/mocks/catalog'
import { server } from '@/mocks/server'
import { findFigurineDetails } from '@/mocks/figurineDetails'
import { apiUrl } from '@/shared/api'
import { getFigurine, getFigurines } from './api'

const captureRequestUrl = () => {
  const urls: URL[] = []
  server.use(
    http.get(apiUrl('/figurines'), ({ request }) => {
      const url = new URL(request.url)
      urls.push(url)
      return HttpResponse.json(queryFigurines(url.searchParams))
    }),
  )
  return urls
}

describe('getFigurines', () => {
  it('requests all figurines without a query string by default', async () => {
    const urls = captureRequestUrl()

    await getFigurines()

    expect(urls[0]?.search).toBe('')
  })

  it('sends filters, sorting and pagination as query parameters', async () => {
    const urls = captureRequestUrl()

    await getFigurines({
      id: ['fig-1', 'fig-2'],
      pantheon: ['greek', 'norse'],
      type: ['god'],
      size: ['large'],
      inStock: true,
      sort: 'price-asc',
      page: 2,
      limit: 6,
    })

    const params = urls[0]?.searchParams
    expect(params?.getAll('id')).toEqual(['fig-1', 'fig-2'])
    expect(params?.getAll('pantheon')).toEqual(['greek', 'norse'])
    expect(params?.getAll('type')).toEqual(['god'])
    expect(params?.getAll('size')).toEqual(['large'])
    expect(params?.get('inStock')).toBe('true')
    expect(params?.get('sort')).toBe('price-asc')
    expect(params?.get('page')).toBe('2')
    expect(params?.get('limit')).toBe('6')
  })

  it('leaves out empty filters and a false inStock', async () => {
    const urls = captureRequestUrl()

    await getFigurines({ pantheon: [], inStock: false })

    expect(urls[0]?.search).toBe('')
  })

  it('fails loudly when the response has no facets', async () => {
    server.use(
      http.get(apiUrl('/figurines'), () =>
        HttpResponse.json({ items: [], total: 0, page: 1, limit: 12 }),
      ),
    )

    await expect(getFigurines()).rejects.toBeInstanceOf(ZodError)
  })
})

describe('getFigurine', () => {
  it('returns the details of a figurine', async () => {
    const figurine = await getFigurine('zeus-thunderer')

    expect(figurine.name).toBe('Зевс Громовержець')
    expect(figurine.character.slug).toBe('zeus')
    expect(figurine.options.map((option) => option.name)).toEqual(['height', 'finish'])
  })

  it('rejects with a 404 for an unknown slug', async () => {
    await expect(getFigurine('nobody')).rejects.toMatchObject({ name: 'ApiError', status: 404 })
  })

  it('keeps a slug with special characters inside one path segment', async () => {
    const slugs: unknown[] = []
    server.use(
      http.get(apiUrl('/figurines/:slug'), ({ params }) => {
        slugs.push(params.slug)
        return new HttpResponse(null, { status: 404 })
      }),
    )

    await getFigurine('a/b?c').catch(() => {})

    expect(slugs).toEqual(['a/b?c'])
  })

  it.each([
    ['misses an option', { height: '15' }],
    ['has an unknown value', { height: '99', finish: 'unpainted' }],
  ])('fails loudly when a variant %s', async (_, options) => {
    const figurine = findFigurineDetails('zeus-thunderer')!
    const variants = [{ ...figurine.variants[0], options }]
    server.use(
      http.get(apiUrl('/figurines/:slug'), () => HttpResponse.json({ ...figurine, variants })),
    )

    await expect(getFigurine('zeus-thunderer')).rejects.toBeInstanceOf(ZodError)
  })
})
