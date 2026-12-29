import { Spinner } from './Spinner'
import styles from './Loader.module.scss'

type LoaderProps = {
  label?: string
  showLabel?: boolean
}

export const Loader = ({ label = 'Завантаження…', showLabel = false }: LoaderProps) => (
  <div className={styles.loader} role="status">
    <Spinner />
    <span className={showLabel ? styles.visibleLabel : styles.label}>{label}</span>
  </div>
)
