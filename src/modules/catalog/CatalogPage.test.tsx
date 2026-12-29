import { screen, waitFor, within } from '@testing-library/react'
import type { UserEvent } from '@testing-library/user-event'
import { delay, http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import type { FigurineList } from '@/features/catalog'
import { queryFigurines } from '@/mocks/catalog'
import { server } from '@/mocks/server'
import { apiUrl } from '@/shared/api'
import { renderRoute } from '@/test/renderRoute'
// The route loads this page lazily. Loading it here keeps the slow first import out of the first test's timeout.
import './CatalogPage'

const findCard = async (name: string) => {
  const link = await screen.findByRole('link', { name })
  return link.closest('article') as HTMLElement
}

const cardNames = () => screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)

const waitForTotal = (text: string) => screen.findByText(text)

describe('CatalogPage', () => {
  it('lists figurines with links, prices and old prices', async () => {
    renderRoute('/figurines')

    const zeus = await findCard('Зевс Громовержець')
    expect(within(zeus).getByRole('link', { name: 'Зевс Громовержець' })).toHaveAttribute(
      'href',
      '/figurines/zeus-thunderer',
    )
    expect(zeus).toHaveTextContent(/від 1\s450\s₴/)
    expect(within(zeus).getByLabelText(/Стара ціна 1\s700\s₴/)).toBeInTheDocument()
    expect(within(zeus).getByText('Греція')).toBeInTheDocument()

    const athena = await findCard('Афіна')
    expect(within(athena).queryByLabelText(/Стара ціна/)).not.toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(9)
  })

  it('applies filters and sort from the URL', async () => {
    renderRoute('/figurines?pantheon=greek&type=god&sort=price-desc')

    await screen.findByRole('link', { name: 'Зевс Громовержець' })
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
      'Посейдон',
      'Зевс Громовержець',
    ])
  })

  it('shows an empty state when there are no figurines', async () => {
    server.use(
      http.get(apiUrl('/figurines'), () =>
        HttpResponse.json<FigurineList>({
          items: [],
          total: 0,
          page: 1,
          limit: 12,
          facets: { pantheon: [], type: [], size: [] },
        }),
      ),
    )

    renderRoute('/figurines')

    expect(await screen.findByText('Фігурок поки немає.')).toBeInTheDocument()
  })

  it('shows an error and loads again on retry', async () => {
    server.use(
      http.get(apiUrl('/figurines'), () => new HttpResponse(null, { status: 500 }), { once: true }),
    )

    const { user } = renderRoute('/figurines')

    expect(await screen.findByRole('alert')).toHaveTextContent('Не вдалося завантажити фігурки.')

    await user.click(screen.getByRole('button', { name: 'Спробувати ще раз' }))

    expect(await screen.findByRole('link', { name: 'Афіна' })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('filters with checkboxes and keeps focus on the clicked one', async () => {
    const { user, router } = renderRoute('/figurines')
    await waitForTotal('Знайдено 12 фігурок')

    const norse = screen.getByRole('checkbox', { name: 'Скандинавський' })
    await user.click(norse)
    await waitForTotal('Знайдено 4 фігурки')

    expect(router.state.location.search).toBe('?pantheon=norse')
    expect(norse).toBeChecked()
    expect(norse).toHaveFocus()
    expect(cardNames()).toEqual(['Одін', 'Тор', 'Фрейя', 'Локі'])
  })

  it('disables options without figurines unless they are checked', async () => {
    renderRoute('/figurines?type=heroine')
    await waitForTotal('Нічого не знайдено')

    expect(screen.getByRole('checkbox', { name: 'Героїня' })).toBeEnabled()
    expect(screen.getByRole('checkbox', { name: 'Грецький' })).toBeDisabled()
  })

  it('removes one filter with its chip', async () => {
    const { user, router } = renderRoute('/figurines?pantheon=greek&type=god&inStock=true')
    await waitForTotal('Знайдено 2 фігурки')

    const chips = within(screen.getByRole('list', { name: 'Вибрані фільтри' }))
    expect(chips.getAllByRole('button').map((chip) => chip.textContent)).toEqual([
      'Грецький',
      'Бог',
      'Лише в наявності',
    ])

    await user.click(chips.getByRole('button', { name: 'Прибрати фільтр «Бог»' }))
    await waitForTotal('Знайдено 3 фігурки')

    expect(router.state.location.search).toBe('?pantheon=greek&inStock=true')
    expect(screen.getByRole('region', { name: 'Результати' })).toHaveFocus()
  })

  it('resets filters from the empty result', async () => {
    const { user, router } = renderRoute('/figurines?type=heroine&sort=price-asc')

    await user.click(await screen.findByRole('button', { name: 'Скинути фільтри' }))
    await waitForTotal('Знайдено 12 фігурок')

    expect(router.state.location.search).toBe('?sort=price-asc')
    expect(screen.queryByRole('list', { name: 'Вибрані фільтри' })).not.toBeInTheDocument()
  })

  it('sorts figurines', async () => {
    const { user, router } = renderRoute('/figurines?pantheon=norse')
    await waitForTotal('Знайдено 4 фігурки')

    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Сортування' }),
      'Спочатку дешевші',
    )

    await waitFor(() => expect(cardNames()).toEqual(['Фрейя', 'Локі', 'Тор', 'Одін']))
    expect(router.state.location.search).toBe('?pantheon=norse&sort=price-asc')
  })

  it('keeps the previous cards while new results load', async () => {
    const { user } = renderRoute('/figurines')
    await waitForTotal('Знайдено 12 фігурок')
    server.use(
      http.get(apiUrl('/figurines'), async ({ request }) => {
        await delay(100)
        return HttpResponse.json(queryFigurines(new URL(request.url).searchParams))
      }),
    )

    await user.click(screen.getByRole('checkbox', { name: 'Грецький' }))

    const results = screen.getByRole('region', { name: 'Результати' })
    expect(await screen.findByText('Оновлюємо результати…')).toBeInTheDocument()
    expect(results).toHaveAttribute('aria-busy', 'true')
    expect(cardNames()).toHaveLength(9)

    await waitForTotal('Знайдено 5 фігурок')
    expect(results).toHaveAttribute('aria-busy', 'false')
    expect(cardNames()).toHaveLength(5)
  })

  it('keeps the filters usable when a filtered request fails', async () => {
    const { user } = renderRoute('/figurines')
    await waitForTotal('Знайдено 12 фігурок')
    server.use(
      http.get(apiUrl('/figurines'), () => new HttpResponse(null, { status: 500 }), { once: true }),
    )

    await user.click(screen.getByRole('checkbox', { name: 'Грецький' }))

    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(screen.getByRole('checkbox', { name: 'Грецький' })).toBeChecked()

    await user.click(screen.getByRole('button', { name: 'Спробувати ще раз' }))
    await waitForTotal('Знайдено 5 фігурок')
  })

  it('filters in the dialog and returns focus to its button on close', async () => {
    const { user, router } = renderRoute('/figurines')
    await waitForTotal('Знайдено 12 фігурок')

    await user.click(screen.getByRole('button', { name: 'Фільтри' }))
    const dialog = within(await screen.findByRole('dialog', { name: 'Фільтри' }))
    await user.click(dialog.getByRole('checkbox', { name: 'Грецький' }))
    await user.click(dialog.getByRole('checkbox', { name: 'Лише в наявності' }))

    await user.click(await dialog.findByRole('button', { name: 'Показати 3 фігурки' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(router.state.location.search).toBe('?pantheon=greek&inStock=true')
    expect(cardNames()).toHaveLength(3)
    expect(screen.getByRole('button', { name: 'Фільтри · 2' })).toHaveFocus()
  })

  it('resets filters in the dialog without closing it', async () => {
    const { user, router } = renderRoute('/figurines?pantheon=greek')
    await waitForTotal('Знайдено 5 фігурок')

    await user.click(screen.getByRole('button', { name: 'Фільтри · 1' }))
    const element = await screen.findByRole('dialog')
    const dialog = within(element)
    await user.click(dialog.getByRole('button', { name: 'Скинути' }))

    expect(await dialog.findByRole('button', { name: 'Показати 12 фігурок' })).toBeInTheDocument()
    expect(dialog.getByRole('checkbox', { name: 'Грецький' })).not.toBeChecked()
    expect(router.state.location.search).toBe('')
    await waitFor(() => expect(element).toContainElement(document.activeElement as HTMLElement))
  })

  it.each([
    ['the close button', (user: UserEvent) => user.click(screen.getByLabelText('Закрити фільтри'))],
    ['Escape', (user: UserEvent) => user.keyboard('{Escape}')],
  ])('closes the dialog with %s', async (_, close) => {
    const { user } = renderRoute('/figurines')
    await waitForTotal('Знайдено 12 фігурок')
    const trigger = screen.getByRole('button', { name: 'Фільтри' })

    await user.click(trigger)
    await screen.findByRole('dialog')
    await close(user)

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  it('loads more figurines and moves focus to the first new one', async () => {
    const { user } = renderRoute('/figurines')

    expect(await screen.findByText('Показано 9 з 12')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Показати ще' }))

    const firstNew = await screen.findByRole('link', { name: 'Посейдон' })
    expect(cardNames()).toHaveLength(12)
    expect(cardNames()[0]).toBe('Зевс Громовержець')
    expect(firstNew).toHaveFocus()
    expect(screen.queryByRole('button', { name: 'Показати ще' })).not.toBeInTheDocument()
  })

  it('has no load more button when everything fits on one page', async () => {
    renderRoute('/figurines?pantheon=greek')
    await waitForTotal('Знайдено 5 фігурок')

    expect(screen.queryByRole('button', { name: 'Показати ще' })).not.toBeInTheDocument()
  })

  it('starts from the first page again after a filter change', async () => {
    const { user } = renderRoute('/figurines')
    await user.click(await screen.findByRole('button', { name: 'Показати ще' }))
    await screen.findByRole('link', { name: 'Посейдон' })

    await user.click(screen.getByRole('checkbox', { name: 'Грецький' }))
    await waitForTotal('Знайдено 5 фігурок')
    await user.click(screen.getByRole('checkbox', { name: 'Грецький' }))

    expect(await screen.findByText('Показано 9 з 12')).toBeInTheDocument()
    expect(cardNames()).toHaveLength(9)
  })

  it('keeps the loaded cards when the next page fails', async () => {
    const { user } = renderRoute('/figurines')
    const loadMore = await screen.findByRole('button', { name: 'Показати ще' })
    server.use(
      http.get(apiUrl('/figurines'), () => new HttpResponse(null, { status: 500 }), { once: true }),
    )

    await user.click(loadMore)

    expect(await screen.findByRole('alert')).toHaveTextContent('Не вдалося завантажити ще фігурки.')
    expect(cardNames()).toHaveLength(9)

    await user.click(screen.getByRole('button', { name: 'Показати ще' }))
    await screen.findByRole('link', { name: 'Посейдон' })
    expect(cardNames()).toHaveLength(12)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
