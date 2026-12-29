import { useEffect, useRef } from 'react'

// "Load more" adds cards above its button and removes the button on the last page. Moving focus to
// the first new card lets keyboard users go on from there instead of losing their place.
export const useFocusNewCard = (count: number) => {
  const listRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const nextIndexRef = useRef<number | null>(null)

  useEffect(() => {
    const index = nextIndexRef.current
    if (index === null || count <= index) return
    nextIndexRef.current = null

    const { activeElement } = document
    const hasMovedOn = activeElement !== document.body && activeElement !== buttonRef.current
    if (hasMovedOn) return

    listRef.current
      ?.querySelectorAll('li')
      [index]?.querySelector('a')
      ?.focus({ preventScroll: true })
  }, [count])

  const expectNewCards = () => {
    nextIndexRef.current = count
  }
  const cancelNewCards = () => {
    nextIndexRef.current = null
  }

  return { listRef, buttonRef, expectNewCards, cancelNewCards }
}
