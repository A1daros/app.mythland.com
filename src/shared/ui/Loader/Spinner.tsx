import clsx from 'clsx'
import styles from './Loader.module.scss'

type SpinnerProps = {
  size?: 'sm' | 'md'
}

export const Spinner = ({ size = 'md' }: SpinnerProps) => (
  <span className={clsx(styles.spinner, size === 'sm' && styles.small)} aria-hidden="true" />
)
