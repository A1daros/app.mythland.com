import '@testing-library/jest-dom/vitest'
import { cleanup, configure } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, vi } from 'vitest'
import { useCartStore } from '@/features/cart'
import { useFavoritesStore } from '@/features/favorites'
import { server } from '@/mocks/server'

// Lazy pages are compiled on first import; under a full parallel run that plus a mocked
// request can exceed the default 1 s of findBy…, which made tests flaky.
configure({ asyncUtilTimeout: 3000 })

beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' })
  // jsdom does not implement scrolling.
  Element.prototype.scrollIntoView = vi.fn()
  window.scrollTo = vi.fn()
  window.matchMedia = (query) =>
    ({ ...new EventTarget(), matches: false, media: query }) as MediaQueryList
})

// Vitest globals are off, so Testing Library cannot clean up on its own.
afterEach(() => {
  cleanup()
  server.resetHandlers()
  localStorage.clear()
  useFavoritesStore.setState({ ids: [] })
  useCartStore.setState({ items: [] })
})

afterAll(() => {
  server.close()
})
