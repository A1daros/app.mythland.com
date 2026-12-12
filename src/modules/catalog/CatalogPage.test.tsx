import { screen, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import type { FigurineList } from '@/features/catalog'
import { server } from '@/mocks/server'
import { apiUrl } from '@/shared/api'
import { renderRoute } from '@/test/renderRoute'

const findCard = async (name: string) => {
  const link = await screen.findByRole('link', { name })
  return link.closest('article') as HTMLElement
}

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
    expect(screen.getAllByRole('article')).toHaveLength(12)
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
})
