import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { ZodError } from 'zod'
import { queryFigurines } from '@/mocks/catalog'
import { server } from '@/mocks/server'
import { apiUrl } from '@/shared/api'
import { getFigurines } from './api'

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
      pantheon: ['greek', 'norse'],
      type: ['god'],
      size: ['large'],
      inStock: true,
      sort: 'price-asc',
      page: 2,
      limit: 6,
    })

    const params = urls[0]?.searchParams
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
