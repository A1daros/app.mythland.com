import { useSyncExternalStore } from 'react'
import { ArrowUpIcon } from '@/shared/ui/icons'
import styles from './BackToTop.module.scss'

const subscribeToScroll = (onChange: () => void) => {
  window.addEventListener('scroll', onChange, { passive: true })
  return () => window.removeEventListener('scroll', onChange)
}
const isPastFirstScreen = () => window.scrollY > window.innerHeight

type BackToTopProps = {
  /** Moves the focus to the page start: this button disappears there, and the focus with it. */
  onFocusStart: () => void
}

export const BackToTop = ({ onFocusStart }: BackToTopProps) => {
  const isVisible = useSyncExternalStore(subscribeToScroll, isPastFirstScreen)
  if (!isVisible) return null

  const handleClick = () => {
    const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: isReducedMotion ? 'instant' : 'smooth' })
    onFocusStart()
  }

  return (
    <div className={styles.wrapper} data-surface="dark">
      <button type="button" className={styles.button} aria-label="Нагору" onClick={handleClick}>
        <ArrowUpIcon />
      </button>
    </div>
  )
}
