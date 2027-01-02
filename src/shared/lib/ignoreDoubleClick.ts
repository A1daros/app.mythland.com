import type { MouseEvent } from 'react'

// For a link that replaces the clicked button in the same place: without this, the second click
// of a double click would land on the new link and leave the page.
export const ignoreDoubleClick = (event: MouseEvent) => {
  if (event.detail > 1) event.preventDefault()
}
