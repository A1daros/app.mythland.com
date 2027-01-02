import { act, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderRoute } from '@/test/renderRoute'
import { RootLayout } from './RootLayout'

const routes = [
  {
    element: <RootLayout />,
    children: [
      { path: '/', element: <section id="contact">Головна</section> },
      { path: '/figurines', element: <h1>Каталог</h1> },
    ],
  },
]

const setScrollY = (value: number) => vi.spyOn(window, 'scrollY', 'get').mockReturnValue(value)

describe('scrolling between pages', () => {
  afterEach(() => vi.restoreAllMocks())

  it('opens a new page at the top and returns to the old place on going back', async () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    const { router } = renderRoute('/figurines', routes)
    setScrollY(700)

    await act(() => router.navigate('/'))
    expect(scrollTo).toHaveBeenLastCalledWith(0, 0)

    await act(() => router.navigate(-1))
    expect(screen.getByRole('heading', { name: 'Каталог' })).toBeInTheDocument()
    expect(scrollTo).toHaveBeenLastCalledWith(0, 700)
  })

  it('scrolls to the section from the URL hash', async () => {
    const scrollIntoView = vi.spyOn(Element.prototype, 'scrollIntoView')
    const { router } = renderRoute('/figurines', routes)

    await act(() => router.navigate('/#contact'))

    expect(scrollIntoView.mock.contexts).toEqual([screen.getByText('Головна')])
  })
})
