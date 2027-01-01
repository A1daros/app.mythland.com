import { screen, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { useFavoritesStore } from '@/features/favorites'
import { queryFigurines } from '@/mocks/catalog'
import { server } from '@/mocks/server'
import { apiUrl } from '@/shared/api'
import { renderRoute } from '@/test/renderRoute'
// The route loads this page lazily. Loading it here keeps the slow first import out of the first test's timeout.
import './FavoritesPage'

const renderFavorites = (ids: string[]) => {
  useFavoritesStore.setState({ ids })
  return renderRoute('/favorites')
}

const findCard = (name: string) => screen.findByRole('heading', { level: 2, name })
const cardNames = () =>
  screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)
const storedIds = () => useFavoritesStore.getState().ids

describe('FavoritesPage', () => {
  it('shows the favorites in the order they were added', async () => {
    renderFavorites(['fig-3', 'fig-1', 'fig-9'])

    await findCard('Одін')
    expect(cardNames()).toEqual(['Одін', 'Зевс Громовержець', 'Фрейя'])
    expect(screen.getByText('3 фігурки')).toBeInTheDocument()
  })

  it('removes a figurine and puts it back at the same position', async () => {
    const { user } = renderFavorites(['fig-3', 'fig-1', 'fig-9'])
    await findCard('Одін')

    await user.click(
      screen.getByRole('button', { name: 'Прибрати «Зевс Громовержець» з улюбленого' }),
    )

    expect(cardNames()).toEqual(['Одін', 'Фрейя'])
    expect(screen.getByText('«Зевс Громовержець» прибрано з улюбленого.')).toBeInTheDocument()
    const undo = screen.getByRole('button', { name: 'Повернути' })
    expect(undo).toHaveFocus()

    await user.click(undo)

    expect(cardNames()).toEqual(['Одін', 'Зевс Громовержець', 'Фрейя'])
    expect(storedIds()).toEqual(['fig-3', 'fig-1', 'fig-9'])
    expect(screen.queryByRole('button', { name: 'Повернути' })).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Улюблене' })).toHaveFocus()
  })

  it('shows the empty list after the last figurine is removed and can still undo', async () => {
    const { user } = renderFavorites(['fig-1'])
    await findCard('Зевс Громовержець')

    await user.click(screen.getByRole('button', { name: /з улюбленого$/ }))

    expect(screen.getByRole('heading', { name: 'Тут поки порожньо' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'До каталогу' })).toHaveAttribute('href', '/figurines')

    await user.click(screen.getByRole('button', { name: 'Повернути' }))

    expect(await findCard('Зевс Громовержець')).toBeInTheDocument()
  })

  it('drops figurines that are no longer sold and says so', async () => {
    renderFavorites(['retired', 'fig-1'])

    expect(
      await screen.findByText('Одну фігурку зняли з продажу, тому її немає у списку.'),
    ).toBeInTheDocument()
    await waitFor(() => expect(storedIds()).toEqual(['fig-1']))
    expect(screen.queryByRole('button', { name: 'Повернути' })).not.toBeInTheDocument()
  })

  it('takes the undo away when the removed figurine is no longer sold', async () => {
    const { user, queryClient } = renderFavorites(['fig-1'])
    await findCard('Зевс Громовержець')
    await user.click(screen.getByRole('button', { name: /з улюбленого$/ }))
    expect(screen.getByRole('button', { name: 'Повернути' })).toBeInTheDocument()

    server.use(
      http.get(apiUrl('/figurines'), () =>
        HttpResponse.json({ ...queryFigurines(new URLSearchParams()), items: [], total: 0 }),
      ),
    )
    await queryClient.invalidateQueries()

    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Повернути' })).not.toBeInTheDocument(),
    )
    expect(screen.getByRole('heading', { name: 'Тут поки порожньо' })).toBeInTheDocument()
  })

  it('keeps every favorite when the API returns only a part of them', async () => {
    server.use(
      http.get(apiUrl('/figurines'), ({ request }) => {
        const params = new URL(request.url).searchParams
        params.set('limit', '1')
        return HttpResponse.json(queryFigurines(params))
      }),
    )
    renderFavorites(['fig-1', 'fig-3'])

    await findCard('Зевс Громовержець')
    expect(storedIds()).toEqual(['fig-1', 'fig-3'])
    expect(screen.queryByText(/зняли з продажу/)).not.toBeInTheDocument()
  })

  it('shows an error, keeps the list and loads again on retry', async () => {
    server.use(
      http.get(apiUrl('/figurines'), () => new HttpResponse(null, { status: 500 }), { once: true }),
    )
    const { user } = renderFavorites(['fig-1'])

    expect(await screen.findByRole('alert')).toHaveTextContent('Не вдалося завантажити улюблене.')
    expect(storedIds()).toEqual(['fig-1'])
    await user.click(screen.getByRole('button', { name: 'Спробувати ще раз' }))

    expect(await findCard('Зевс Громовержець')).toBeInTheDocument()
  })
})
