import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderRoute } from '@/test/renderRoute'
import { useCatalogParams } from './useCatalogParams'

const Probe = () => {
  const { params, query, toggle, setInStock, setSort, reset } = useCatalogParams()

  return (
    <>
      <output aria-label="params">{JSON.stringify(params)}</output>
      <output aria-label="query">{JSON.stringify(query)}</output>
      <button onClick={() => toggle('pantheon', 'greek')}>greek</button>
      <button onClick={() => toggle('pantheon', 'norse')}>norse</button>
      <button onClick={() => setInStock(true)}>in stock</button>
      <button onClick={() => setSort('price-asc')}>cheap first</button>
      <button onClick={() => setSort('new')}>new first</button>
      <button onClick={reset}>reset</button>
    </>
  )
}

const renderProbe = (path: string) => {
  const result = renderRoute(path, [{ path: '/figurines', Component: Probe }])
  const search = () => new URLSearchParams(result.router.state.location.search)
  return { ...result, search }
}

const readJson = (label: string) => JSON.parse(screen.getByLabelText(label).textContent ?? '')

describe('useCatalogParams', () => {
  it('reads filters and sort from the URL', () => {
    renderProbe('/figurines?pantheon=greek&pantheon=norse&size=small&inStock=true&sort=price-desc')

    expect(readJson('params')).toEqual({
      pantheon: ['greek', 'norse'],
      type: [],
      size: ['small'],
      inStock: true,
      sort: 'price-desc',
    })
    expect(readJson('query')).toEqual({
      pantheon: ['greek', 'norse'],
      size: ['small'],
      inStock: true,
      sort: 'price-desc',
    })
  })

  it('ignores invalid values and duplicates', () => {
    renderProbe('/figurines?pantheon=greek&pantheon=greek&pantheon=<b>&inStock=yes&sort=random')

    expect(readJson('params')).toEqual({
      pantheon: ['greek'],
      type: [],
      size: [],
      inStock: false,
      sort: 'new',
    })
    expect(readJson('query')).toEqual({ pantheon: ['greek'] })
  })

  it('toggles a filter value on and off', async () => {
    const { user, search } = renderProbe('/figurines?pantheon=greek')

    await user.click(screen.getByRole('button', { name: 'norse' }))
    expect(search().getAll('pantheon')).toEqual(['greek', 'norse'])

    await user.click(screen.getByRole('button', { name: 'greek' }))
    expect(search().getAll('pantheon')).toEqual(['norse'])
    expect(readJson('params').pantheon).toEqual(['norse'])
  })

  it('keeps the default sort out of the URL', async () => {
    const { user, search } = renderProbe('/figurines')

    await user.click(screen.getByRole('button', { name: 'cheap first' }))
    expect(search().get('sort')).toBe('price-asc')

    await user.click(screen.getByRole('button', { name: 'new first' }))
    expect(search().has('sort')).toBe(false)
  })

  it('resets filters but keeps sort and unrelated parameters', async () => {
    const { user, search } = renderProbe(
      '/figurines?pantheon=greek&type=god&sort=price-asc&utm_source=instagram',
    )

    await user.click(screen.getByRole('button', { name: 'in stock' }))
    expect(search().get('inStock')).toBe('true')

    await user.click(screen.getByRole('button', { name: 'reset' }))
    expect(search().toString()).toBe('sort=price-asc&utm_source=instagram')
  })
})
