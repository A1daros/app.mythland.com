import { screen, within } from '@testing-library/react'
import { delay, http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { useCartStore, type CartItem } from '@/features/cart'
import { quoteCart } from '@/mocks/cart'
import { server } from '@/mocks/server'
import { apiUrl } from '@/shared/api'
import { renderRoute } from '@/test/renderRoute'
// The route loads this page lazily. Loading it here keeps the slow first import out of the first test's timeout.
import './CartPage'

const zeus: CartItem = { figurineId: 'fig-1', variantId: 'fig-1-15-unpainted', quantity: 1 }
const thor: CartItem = { figurineId: 'fig-5', variantId: 'fig-5-15-unpainted', quantity: 2 }
const retired: CartItem = { figurineId: 'fig-6', variantId: 'retired', quantity: 1 }

const renderCart = (items: CartItem[]) => {
  useCartStore.setState({ items })
  return renderRoute('/cart')
}

const findItem = async (name: string) => {
  const list = await screen.findByRole('list', { name: 'Товари в кошику' })
  const heading = within(list).getByRole('heading', { name })
  return within(
    within(list)
      .getAllByRole('listitem')
      .find((row) => row.contains(heading))!,
  )
}
const summary = () => within(screen.getByRole('region', { name: 'Ваше замовлення' }))

describe('CartPage', () => {
  it('shows the items with their variants, prices and the total', async () => {
    renderCart([zeus, thor])

    const row = await findItem('Тор')
    expect(row.getByText('15 см · Нефарбована')).toBeInTheDocument()
    expect(row.getByText(/^2\s800\s₴$/)).toBeInTheDocument()
    expect(row.getByLabelText(/Стара ціна 3\s300\s₴/)).toBeInTheDocument()
    expect(row.getByText(/^1\s400\s₴ за шт\.$/)).toBeInTheDocument()
    expect(row.getByRole('link', { name: 'Тор' })).toHaveAttribute('href', '/figurines/thor')

    expect(summary().getByText('3 товари')).toBeInTheDocument()
    expect(summary().getByText(/^−750\s₴$/)).toBeInTheDocument()
    expect(summary().getByText(/^4\s250\s₴$/)).toBeInTheDocument()
    expect(summary().getByRole('link', { name: 'Оформити замовлення' })).toHaveAttribute(
      'href',
      '/checkout',
    )
  })

  it('takes the new total from the API and keeps the old one until it arrives', async () => {
    const { user } = renderCart([zeus])
    const row = await findItem('Зевс Громовержець')
    server.use(
      http.post(
        apiUrl('/cart/quote'),
        async () => {
          await delay(100)
        },
        { once: true },
      ),
    )

    await user.click(row.getByRole('button', { name: 'Збільшити кількість' }))

    expect(useCartStore.getState().items).toEqual([{ ...zeus, quantity: 2 }])
    expect(summary().getByText('Оновлюємо суму…')).toBeInTheDocument()
    expect(summary().getAllByText(/^1\s450\s₴$/)).not.toHaveLength(0)

    expect(await summary().findByText(/^2\s900\s₴$/)).toBeInTheDocument()
    expect(summary().queryByText('Оновлюємо суму…')).not.toBeInTheDocument()
  })

  it('does not go below one item', async () => {
    const { user } = renderCart([zeus])
    const row = await findItem('Зевс Громовержець')

    await user.click(row.getByRole('button', { name: 'Зменшити кількість' }))

    expect(useCartStore.getState().items).toEqual([zeus])
  })

  it('stops at the quantity limit and explains it', async () => {
    const { user } = renderCart([{ ...zeus, quantity: 9 }])
    const row = await findItem('Зевс Громовержець')
    const increase = row.getByRole('button', { name: 'Збільшити кількість' })
    expect(row.queryByText('Не більше 10 шт.')).not.toBeInTheDocument()

    await user.click(increase)

    expect(row.getByText('Не більше 10 шт.')).toBeInTheDocument()
    expect(increase).toHaveAttribute('aria-disabled', 'true')
    expect(increase).toHaveFocus()

    await user.click(increase)
    expect(useCartStore.getState().items).toEqual([{ ...zeus, quantity: 10 }])
  })

  it('removes an item and puts it back with its quantity', async () => {
    const { user } = renderCart([thor, zeus])
    await findItem('Тор')

    await user.click(screen.getByRole('button', { name: /^Прибрати з кошика: Тор/ }))

    expect(screen.queryByRole('heading', { name: 'Тор' })).not.toBeInTheDocument()
    expect(screen.getByText('«Тор» прибрано з кошика.')).toBeInTheDocument()
    const undo = screen.getByRole('button', { name: 'Повернути' })
    expect(undo).toHaveFocus()

    await user.click(undo)

    expect(useCartStore.getState().items).toEqual([thor, zeus])
    expect(await screen.findByRole('heading', { name: 'Тор' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Повернути' })).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Кошик' })).toHaveFocus()
  })

  it('shows the empty cart after the last item is removed and can still undo', async () => {
    const { user } = renderCart([zeus])
    await findItem('Зевс Громовержець')

    await user.click(screen.getByRole('button', { name: /^Прибрати з кошика/ }))

    expect(screen.getByRole('heading', { name: 'У кошику порожньо' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'До каталогу' })).toHaveAttribute('href', '/figurines')

    await user.click(screen.getByRole('button', { name: 'Повернути' }))

    expect(await findItem('Зевс Громовержець')).toBeDefined()
  })

  it('blocks the checkout until an unavailable variant is removed', async () => {
    const { user } = renderCart([zeus, retired])
    const row = await findItem('Геракл')

    expect(row.getByText('Цей варіант більше не продається')).toBeInTheDocument()
    expect(row.getByRole('link', { name: 'Вибрати інший' })).toHaveAttribute(
      'href',
      '/figurines/heracles',
    )
    const checkout = summary().getByRole('button', { name: 'Оформити замовлення' })
    expect(checkout).toBeDisabled()
    expect(checkout).toHaveAccessibleDescription(
      'Приберіть недоступні фігурки, щоб оформити замовлення.',
    )

    await user.click(row.getByRole('button', { name: /^Прибрати/ }))

    expect(summary().getByRole('link', { name: 'Оформити замовлення' })).toBeInTheDocument()
  })

  it('shows an error instead of hiding an item the API did not price', async () => {
    server.use(
      http.post(apiUrl('/cart/quote'), () => HttpResponse.json(quoteCart([zeus])), { once: true }),
    )
    renderCart([zeus, thor])

    expect(await screen.findByRole('alert')).toHaveTextContent('Не вдалося завантажити кошик.')
  })

  it('shows an error, keeps the items and loads again on retry', async () => {
    server.use(
      http.post(apiUrl('/cart/quote'), () => new HttpResponse(null, { status: 500 }), {
        once: true,
      }),
    )
    const { user } = renderCart([zeus])

    expect(await screen.findByRole('alert')).toHaveTextContent('Не вдалося завантажити кошик.')
    expect(useCartStore.getState().items).toEqual([zeus])
    await user.click(screen.getByRole('button', { name: 'Спробувати ще раз' }))

    expect(await findItem('Зевс Громовержець')).toBeDefined()
  })
})
