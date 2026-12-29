import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderRoute } from '@/test/renderRoute'

const HOME_HEADING = 'Боги й герої, яких можна взяти в руки'

const findPageHeading = (name: string | RegExp) => screen.findByRole('heading', { level: 1, name })

describe('routes', () => {
  it.each([
    ['/', HOME_HEADING],
    ['/figurines', 'Каталог фігурок'],
    ['/figurines/zeus-thunderer', 'Зевс Громовержець'],
    ['/lore', 'Міфологія'],
    ['/lore/greek', 'Пантеон: greek'],
    ['/lore/greek/zeus', 'Персонаж: zeus'],
    ['/favorites', 'Улюблене'],
    ['/cart', 'Кошик'],
    ['/checkout', 'Оформлення замовлення'],
  ])('renders the page for %s', async (path, heading) => {
    renderRoute(path)

    expect(await findPageHeading(heading)).toBeInTheDocument()
  })

  it('passes the pantheon to the character page', async () => {
    renderRoute('/lore/norse/odin')

    await findPageHeading('Персонаж: odin')
    expect(screen.getByText('Пантеон: norse')).toBeInTheDocument()
  })

  it('shows the 404 page for an unknown path, inside the layout', async () => {
    renderRoute('/no-such-page')

    expect(await findPageHeading('Сторінку не знайдено')).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Головне меню' })).toBeInTheDocument()
  })
})

describe('main navigation', () => {
  it('navigates to a page and marks its link as current', async () => {
    const { user, router } = renderRoute('/')
    await findPageHeading(HOME_HEADING)

    const nav = screen.getByRole('navigation', { name: 'Головне меню' })
    await user.click(within(nav).getByRole('link', { name: 'Фігурки' }))

    expect(await findPageHeading('Каталог фігурок')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/figurines')
    expect(within(nav).getByRole('link', { name: 'Фігурки' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(within(nav).getByRole('link', { name: 'Міфологія' })).not.toHaveAttribute('aria-current')
  })

  it('links the logo to the home page', async () => {
    const { user } = renderRoute('/cart')
    await findPageHeading('Кошик')

    await user.click(within(screen.getByRole('banner')).getByRole('link', { name: 'MythLand' }))

    expect(await findPageHeading(HOME_HEADING)).toBeInTheDocument()
  })

  it('links "Контакти" to the contact section of the home page', async () => {
    const { user, router } = renderRoute('/cart')
    await findPageHeading('Кошик')

    const nav = screen.getByRole('navigation', { name: 'Головне меню' })
    await user.click(within(nav).getByRole('link', { name: 'Контакти' }))

    expect(await screen.findByRole('region', { name: 'Зв’яжіться з нами' })).toBeInTheDocument()
    expect(router.state.location).toMatchObject({ pathname: '/', hash: '#contact' })
  })
})
