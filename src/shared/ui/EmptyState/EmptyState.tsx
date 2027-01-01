import type { ComponentType, ReactNode } from 'react'
import { SearchMinusIcon, type IconProps } from '../icons'
import styles from './EmptyState.module.scss'

type EmptyStateProps = {
  title: string
  text: string
  icon?: ComponentType<IconProps>
  headingLevel?: 'h1' | 'h2'
  /** The way out: a button or a link. */
  children: ReactNode
}

export const EmptyState = ({
  title,
  text,
  icon: Icon = SearchMinusIcon,
  headingLevel: Heading = 'h2',
  children,
}: EmptyStateProps) => (
  <div className={styles.empty}>
    <Icon size={48} strokeWidth={1.4} className={styles.icon} />
    <Heading className={styles.title}>{title}</Heading>
    <p className={styles.text}>{text}</p>
    {children}
  </div>
)
