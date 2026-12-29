import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderRoute } from '@/test/renderRoute'
import { Breadcrumbs } from './Breadcrumbs'

const Trail = () => (
  <Breadcrumbs
    items={[
      { label: 'Головна', to: '/' },
      { label: 'Каталог', to: '/figurines' },
      { label: 'Зевс Громовержець', to: '/figurines/zeus' },
    ]}
  />
)

const renderTrail = () =>
  renderRoute('/figurines/zeus', [
    { path: '/', element: <h1>Головна сторінка</h1> },
    { path: '/figurines', element: <h1>Каталог</h1> },
    { path: '/figurines/zeus', Component: Trail },
  ])

describe('Breadcrumbs', () => {
  it('links every item but the current page', () => {
    renderTrail()

    const nav = screen.getByRole('navigation', { name: 'Хлібні крихти' })
    expect(
      within(nav)
        .getAllByRole('link')
        .map((link) => link.textContent),
    ).toEqual(['Головна', 'Каталог'])
    expect(within(nav).getByText('Зевс Громовержець')).toHaveAttribute('aria-current', 'page')
  })

  it('hides separators from the list items read aloud', () => {
    renderTrail()

    expect(screen.getAllByRole('listitem')).toHaveLength(3)
  })

  it('navigates through a crumb', async () => {
    const { user, router } = renderTrail()

    await user.click(screen.getByRole('link', { name: 'Каталог' }))
    expect(router.state.location.pathname).toBe('/figurines')
    expect(await screen.findByRole('heading', { name: 'Каталог' })).toBeInTheDocument()
  })
})
