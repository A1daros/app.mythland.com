import { act, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderRoute } from '@/test/renderRoute'
import { RootLayout } from '../../RootLayout'

const routes = [{ element: <RootLayout />, children: [{ path: '/', element: <h1>Головна</h1> }] }]

const scrollPageTo = (scrollY: number) => {
  vi.spyOn(window, 'scrollY', 'get').mockReturnValue(scrollY)
  act(() => {
    window.dispatchEvent(new Event('scroll'))
  })
}
const button = () => screen.queryByRole('button', { name: 'Нагору' })

describe('BackToTop', () => {
  afterEach(() => vi.restoreAllMocks())

  it('appears only after the first screen', () => {
    renderRoute('/', routes)
    expect(button()).not.toBeInTheDocument()

    scrollPageTo(window.innerHeight + 1)
    expect(button()).toBeInTheDocument()

    scrollPageTo(0)
    expect(button()).not.toBeInTheDocument()
  })

  it('scrolls to the top and moves the focus to the page start', async () => {
    const { user } = renderRoute('/', routes)
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    scrollPageTo(window.innerHeight + 1)

    await user.click(button()!)

    expect(scrollTo).toHaveBeenLastCalledWith({ top: 0, behavior: 'smooth' })
    expect(screen.getAllByRole('link')[0]).toHaveFocus()
  })
})
