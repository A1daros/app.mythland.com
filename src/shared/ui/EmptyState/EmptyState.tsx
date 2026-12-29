import type { ReactNode } from 'react'
import { SearchMinusIcon } from '../icons'
import styles from './EmptyState.module.scss'

type EmptyStateProps = {
  title: string
  text: string
  headingLevel?: 'h1' | 'h2'
  /** The way out: a button or a link. */
  children: ReactNode
}

export const EmptyState = ({
  title,
  text,
  headingLevel: Heading = 'h2',
  children,
}: EmptyStateProps) => (
  <div className={styles.empty}>
    <SearchMinusIcon size={48} strokeWidth={1.4} className={styles.icon} />
    <Heading className={styles.title}>{title}</Heading>
    <p className={styles.text}>{text}</p>
    {children}
  </div>
)
