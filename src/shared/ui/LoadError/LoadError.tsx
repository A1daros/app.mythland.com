import { Button } from '../Button'
import { AlertIcon } from '../icons'
import styles from './LoadError.module.scss'

type LoadErrorProps = {
  title: string
  text: string
  onRetry: () => void
}

export const LoadError = ({ title, text, onRetry }: LoadErrorProps) => (
  <div role="alert" className={styles.error}>
    <AlertIcon size={44} strokeWidth={1.6} className={styles.icon} />
    <p className={styles.title}>{title}</p>
    <p className={styles.text}>{text}</p>
    <Button variant="secondary" onClick={onRetry}>
      Спробувати ще раз
    </Button>
  </div>
)
