import { act, screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useFavoritesStore } from '@/features/favorites'
import { renderRoute } from '@/test/renderRoute'
import { RootLayout } from '../../RootLayout'

const page = (path: string) => ({ path, element: <h1>{path}</h1> })
const routes = [
  {
    element: <RootLayout />,
    children: ['/', '/figurines', '/lore', '/favorites', '/cart'].map(page),
  },
]

const openMenu = async (path = '/figurines') => {
  const view = renderRoute(path, routes)
  const trigger = screen.getByRole('button', { name: 'Відкрити меню' })
  await view.user.click(trigger)
  return { ...view, trigger, menu: within(screen.getByRole('dialog', { name: 'Меню' })) }
}

describe('MobileMenu', () => {
  it('marks the current page and shows how many figurines are saved', async () => {
    useFavoritesStore.setState({ ids: ['fig-1', 'fig-2'] })
    const { menu } = await openMenu()

    expect(menu.getByRole('link', { name: 'Фігурки' })).toHaveAttribute('aria-current', 'page')
    expect(menu.getByRole('link', { name: 'Міфологія' })).not.toHaveAttribute('aria-current')
    expect(menu.getByRole('link', { name: 'Улюблене 2' })).toBeInTheDocument()
    expect(menu.getByRole('link', { name: 'Кошик' })).toBeInTheDocument()
  })

  it.each([
    ['Міфологія', '/lore', ''],
    ['Фігурки', '/figurines', ''],
    ['Контакти', '/', '#contact'],
    ['Кошик', '/cart', ''],
    ['MythLand', '/', ''],
  ])('closes after a click on "%s"', async (name, pathname, hash) => {
    const { user, menu, router } = await openMenu()

    await user.click(menu.getByRole('link', { name }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(router.state.location).toMatchObject({ pathname, hash })
  })

  it('closes when the user goes back in the browser', async () => {
    const { user, router } = renderRoute('/figurines', routes)
    await act(() => router.navigate('/lore'))
    await user.click(screen.getByRole('button', { name: 'Відкрити меню' }))

    await act(() => router.navigate(-1))

    expect(router.state.location.pathname).toBe('/figurines')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())

    await act(() => router.navigate(1))
    expect(router.state.location.pathname).toBe('/lore')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('closes with Escape and the close button, and returns the focus', async () => {
    const { user, menu, trigger } = await openMenu()

    await user.click(menu.getByRole('button', { name: 'Закрити меню' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await waitFor(() => expect(trigger).toHaveFocus())

    await user.keyboard('{Enter}')
    expect(screen.getByRole('dialog', { name: 'Меню' })).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await waitFor(() => expect(trigger).toHaveFocus())
  })
})
