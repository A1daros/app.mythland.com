import type { ReactNode } from 'react'
import styles from './PantheonSymbol.module.scss'

// The same symbols as on the pantheon cards of the home page: bolt, valknut, eye in the sun.
const symbols: Record<string, { viewBox: string; shape: ReactNode }> = {
  greek: {
    viewBox: '0 0 24 24',
    shape: <path className={styles.solid} d="M13.5 2 5 13.5h5.5L9 22l9.5-12.5H13L13.5 2Z" />,
  },
  norse: {
    viewBox: '0 0 100 100',
    shape: (
      <>
        <polygon points="10,86 32,48 54,86" />
        <polygon points="46,86 68,48 90,86" />
        <polygon points="28,62 50,24 72,62" />
      </>
    ),
  },
  egyptian: {
    viewBox: '0 0 120 120',
    shape: (
      <>
        <path d="M60 6v14M60 100v14M6 60h14M100 60h14M22 22l10 10M88 88l10 10M22 98l10-10M88 32l10-10" />
        <circle cx="60" cy="60" r="32" />
        <path d="M44 60c5-7 11-10 16-10s11 3 16 10c-5 7-11 10-16 10s-11-3-16-10Z" />
        <circle className={styles.solid} cx="60" cy="60" r="4.5" />
      </>
    ),
  },
}

export const PantheonSymbol = ({ pantheon }: { pantheon: string }) => {
  const symbol = symbols[pantheon]
  if (!symbol) return null

  return (
    <svg className={styles.symbol} viewBox={symbol.viewBox} aria-hidden="true">
      {symbol.shape}
    </svg>
  )
}
