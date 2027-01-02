import { screen, waitFor, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { useCartStore } from '@/features/cart'
import { server } from '@/mocks/server'
import { apiUrl } from '@/shared/api'
import { renderRoute } from '@/test/renderRoute'
// The route loads this page lazily. Loading it here keeps the slow first import out of the first test's timeout.
import './FigurinePage'

const renderZeus = async () => {
  const result = renderRoute('/figurines/zeus-thunderer')
  await screen.findByRole('heading', { level: 1, name: 'Зевс Громовержець' })
  return result
}

const main = () => within(screen.getByRole('main'))
const radio = (name: string) => screen.getByRole('radio', { name })

describe('FigurinePage', () => {
  it('shows the first variant with its discount', async () => {
    await renderZeus()

    expect(radio('15 см')).toBeChecked()
    expect(radio('Нефарбована')).toBeChecked()
    expect(screen.getByLabelText(/Стара ціна 1\s700\s₴/)).toBeInTheDocument()
    expect(screen.getByText('Готова до відправлення')).toBeInTheDocument()
  })

  it('updates price, availability and specs with the variant', async () => {
    const { user } = await renderZeus()

    await user.click(radio('20 см'))
    await user.click(radio('Розфарбована вручну'))

    expect(main().getAllByText(/^2\s450\s₴$/)[0]).toBeInTheDocument()
    expect(screen.queryByLabelText(/Стара ціна/)).not.toBeInTheDocument()
    expect(screen.getByText('Друкуємо під замовлення')).toBeInTheDocument()

    const specs = within(screen.getByRole('region', { name: 'Характеристики' }))
    expect(specs.getByText('20 см')).toBeInTheDocument()
    expect(specs.getByText('Розфарбована вручну')).toBeInTheDocument()
  })

  it('switches the finish when the chosen height is not sold with it', async () => {
    const { user } = await renderZeus()
    await user.click(radio('Розфарбована вручну'))

    await user.click(radio('30 см'))

    expect(radio('Нефарбована')).toBeChecked()
    expect(radio('Розфарбована вручну')).toBeDisabled()
    expect(screen.getByRole('group', { name: /Виконання/ })).toHaveAccessibleDescription(
      'Недоступно для «30 см»: Розфарбована вручну',
    )
  })

  it('adds the chosen variant to the cart and moves focus to the cart link', async () => {
    const { user } = await renderZeus()
    await user.click(radio('20 см'))

    await user.click(screen.getByRole('button', { name: 'Додати в кошик' }))

    expect(useCartStore.getState().items).toEqual([
      { figurineId: 'fig-1', variantId: 'fig-1-20-unpainted', quantity: 1 },
    ])
    const cartLink = screen.getByRole('link', { name: 'У кошику · Перейти' })
    expect(cartLink).toHaveFocus()
    expect(cartLink).toHaveAttribute('href', '/cart')

    await user.click(radio('15 см'))
    expect(screen.getByRole('button', { name: 'Додати в кошик' })).toBeInTheDocument()

    await user.click(radio('20 см'))
    expect(radio('20 см')).toHaveFocus()
  })

  it('shows the photo picked in the gallery', async () => {
    const { user } = await renderZeus()
    const thumbs = within(screen.getByRole('group', { name: 'Вибір фото' })).getAllByRole('button')
    expect(thumbs[0]).toHaveAttribute('aria-pressed', 'true')

    await user.click(thumbs[2])

    expect(thumbs[2]).toHaveAttribute('aria-pressed', 'true')
    expect(thumbs[0]).toHaveAttribute('aria-pressed', 'false')
  })

  it('tells who the character is and links to their story', async () => {
    const { user, router } = await renderZeus()
    const who = within(screen.getByRole('region', { name: 'Зевс, цар богів' }))
    expect(who.getByText(/скинув батька Кроноса/)).toBeInTheDocument()
    expect(who.getByRole('link', { name: 'Ілюстрація до історії Зевса' })).toHaveAttribute(
      'href',
      '/lore/greek/zeus',
    )

    await user.click(who.getByRole('link', { name: 'Читати історію Зевса' }))

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Персонаж: zeus' }),
    ).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/lore/greek/zeus')
  })

  it('opens a related figurine with its own variant', async () => {
    const { user, router } = await renderZeus()
    await user.click(radio('30 см'))

    const related = within(await screen.findByRole('region', { name: 'Ще з грецького пантеону' }))
    expect(related.queryByRole('link', { name: 'Зевс Громовержець' })).not.toBeInTheDocument()
    await user.click(related.getByRole('link', { name: 'Афіна' }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Афіна' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/figurines/athena')
    expect(radio('15 см')).toBeChecked()
  })

  it('says that an unknown figurine does not exist', async () => {
    renderRoute('/figurines/nobody')

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Такої фігурки немає' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'До каталогу' })).toHaveAttribute('href', '/figurines')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    await waitFor(() => expect(document.title).toBe('Такої фігурки немає — MythLand'))
  })

  it('shows an error and loads again on retry', async () => {
    server.use(
      http.get(apiUrl('/figurines/:slug'), () => new HttpResponse(null, { status: 500 }), {
        once: true,
      }),
    )
    const { user } = renderRoute('/figurines/zeus-thunderer')

    expect(await screen.findByRole('alert')).toHaveTextContent('Не вдалося завантажити фігурку.')
    await user.click(screen.getByRole('button', { name: 'Спробувати ще раз' }))

    expect(await screen.findByRole('radio', { name: '15 см' })).toBeInTheDocument()
  })
})
