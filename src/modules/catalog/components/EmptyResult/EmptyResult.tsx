import { Button } from '@/shared/ui/Button'
import { SearchMinusIcon } from '@/shared/ui/icons'
import styles from './EmptyResult.module.scss'

type EmptyResultProps = {
  onReset: () => void
}

export const EmptyResult = ({ onReset }: EmptyResultProps) => (
  <div className={styles.empty}>
    <SearchMinusIcon size={48} strokeWidth={1.4} className={styles.icon} />
    <h2 className={styles.title}>За цими фільтрами нічого немає</h2>
    <p className={styles.text}>Спробуйте прибрати частину фільтрів або подивіться всі фігурки.</p>
    <Button variant="secondary" onClick={onReset}>
      Скинути фільтри
    </Button>
  </div>
)
