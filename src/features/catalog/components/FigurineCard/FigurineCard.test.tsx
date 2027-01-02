import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation } from 'react-router'
import { describe, expect, it } from 'vitest'
import { useCartStore } from '@/features/cart'
import type { FigurineSummary } from '../../schemas'
import { FigurineCard } from './FigurineCard'

const figurine: FigurineSummary = {
  id: 'zeus',
  slug: 'zeus',
  name: 'Зевс',
  pantheon: 'greek',
  characterType: 'god',
  priceFrom: { amount: 1200, oldAmount: null, discountPercent: null },
  defaultVariantId: 'zeus-15-unpainted',
  heightCm: { from: 15, to: 30 },
  availability: 'in_stock',
  image: { url: '/zeus.webp', alt: 'Фігурка Зевса' },
}

const CurrentPath = () => <p data-testid="path">{useLocation().pathname}</p>

const renderCard = (props: Partial<FigurineSummary> = {}) => {
  render(
    <MemoryRouter initialEntries={['/figurines']}>
      <CurrentPath />
      <FigurineCard figurine={{ ...figurine, ...props }} />
    </MemoryRouter>,
  )
  return userEvent.setup()
}

describe('FigurineCard', () => {
  it('links the title to the figurine page', () => {
    renderCard()

    expect(screen.getByRole('link', { name: 'Зевс' })).toHaveAttribute('href', '/figurines/zeus')
  })

  it('hides the old price and the discount without a discount', () => {
    renderCard()

    expect(screen.queryByLabelText(/Стара ціна/)).not.toBeInTheDocument()
    expect(screen.queryByText(/Знижка/)).not.toBeInTheDocument()
  })

  it('shows the old price and the discount percent from the API when discounted', () => {
    renderCard({ priceFrom: { amount: 1000, oldAmount: 1200, discountPercent: 17 } })

    expect(screen.getByLabelText(/Стара ціна/)).toBeInTheDocument()
    expect(screen.getByRole('article')).toHaveTextContent('Знижка −17%')
  })

  it('shows the pantheon region and the character type', () => {
    renderCard({ pantheon: 'norse', characterType: 'goddess' })

    expect(screen.getByText('Пантеон').nextElementSibling).toHaveTextContent('Скандинавія')
    expect(screen.getByText('Тип').nextElementSibling).toHaveTextContent('Богиня')
  })

  it('shows the height range of the variants', () => {
    renderCard()

    expect(screen.getByText('15–30 см')).toBeInTheDocument()
  })

  it('shows one height when all variants have the same height', () => {
    renderCard({ heightCm: { from: 20, to: 20 } })

    expect(screen.getByText('20 см')).toBeInTheDocument()
  })

  it.each([
    ['in_stock', 'В наявності'],
    ['made_to_order', 'Під замовлення'],
  ] as const)('shows availability %s as «%s»', (availability, label) => {
    renderCard({ availability })

    expect(screen.getByText(label)).toBeInTheDocument()
  })

  it('adds the variant behind the shown price to the cart', async () => {
    const user = renderCard()

    await user.click(screen.getByRole('button', { name: 'Додати «Зевс» у кошик' }))

    expect(useCartStore.getState().items).toEqual([
      { figurineId: 'zeus', variantId: 'zeus-15-unpainted', quantity: 1 },
    ])
  })

  it('links to the cart once the figurine is there', async () => {
    const user = renderCard()

    await user.click(screen.getByRole('button', { name: 'Додати «Зевс» у кошик' }))

    const cartLink = screen.getByRole('link', { name: '«Зевс» у кошику, перейти до кошика' })
    expect(cartLink).toHaveAttribute('href', '/cart')
    expect(cartLink).toHaveFocus()
    expect(screen.queryByRole('button', { name: /кошик/ })).not.toBeInTheDocument()
  })

  it('ignores the second click of a double click on the button that became a link', async () => {
    const user = renderCard()
    await user.click(screen.getByRole('button', { name: 'Додати «Зевс» у кошик' }))
    const cartLink = screen.getByRole('link', { name: /^«Зевс» у кошику/ })

    fireEvent.click(cartLink, { detail: 2 })

    expect(screen.getByTestId('path')).toHaveTextContent('/figurines')

    await user.click(cartLink)
    expect(screen.getByTestId('path')).toHaveTextContent('/cart')
  })

  it('toggles the figurine in favorites', async () => {
    const user = renderCard()

    await user.click(screen.getByRole('button', { name: 'Додати «Зевс» в улюблене' }))

    expect(screen.getByRole('button', { name: 'Прибрати «Зевс» з улюбленого' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })
})
