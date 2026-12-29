import { Button } from '@/shared/ui/Button'
import { AlertIcon } from '@/shared/ui/icons'
import styles from './LoadError.module.scss'

type LoadErrorProps = {
  onRetry: () => void
}

export const LoadError = ({ onRetry }: LoadErrorProps) => (
  <div role="alert" className={styles.error}>
    <AlertIcon size={44} strokeWidth={1.6} className={styles.icon} />
    <p className={styles.title}>Не вдалося завантажити фігурки.</p>
    <p className={styles.text}>
      Перевірте з’єднання й спробуйте ще раз. Вибрані фільтри збережуться.
    </p>
    <Button variant="secondary" onClick={onRetry}>
      Спробувати ще раз
    </Button>
  </div>
)
