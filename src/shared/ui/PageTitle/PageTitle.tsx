import { useEffect } from 'react'

const SITE_TITLE = 'MythLand — 3D-друковані фігурки богів і героїв'

type PageTitleProps = {
  /** Without it the tab shows the site title (the home page, a page still loading its data). */
  title?: string
}

// Not React's own <title>: index.html already has one (for link previews), and the browser uses the first.
export const PageTitle = ({ title }: PageTitleProps) => {
  useEffect(() => {
    document.title = title ? `${title} — MythLand` : SITE_TITLE
  }, [title])

  return null
}
