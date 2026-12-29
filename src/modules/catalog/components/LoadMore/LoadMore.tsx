import type { Ref } from 'react'
import { Button } from '@/shared/ui/Button'
import { Spinner } from '@/shared/ui/Loader'
import styles from './LoadMore.module.scss'

type LoadMoreProps = {
  shown: number
  total: number
  isLoading: boolean
  isError: boolean
  onLoadMore: () => void
  buttonRef?: Ref<HTMLButtonElement>
}

export const LoadMore = ({
  shown,
  total,
  isLoading,
  isError,
  onLoadMore,
  buttonRef,
}: LoadMoreProps) => (
  <div className={styles.loadMore}>
    <p className={styles.progress}>
      Показано {shown} з {total}
    </p>
    {isError && (
      <p role="alert" className={styles.error}>
        Не вдалося завантажити ще фігурки. Спробуйте ще раз.
      </p>
    )}
    {/* aria-disabled instead of disabled: a disabled button would drop keyboard focus. */}
    <Button
      ref={buttonRef}
      variant="secondary"
      aria-disabled={isLoading}
      onClick={() => {
        if (!isLoading) onLoadMore()
      }}
    >
      {isLoading && <Spinner size="sm" />}
      {isLoading ? 'Завантажуємо…' : 'Показати ще'}
    </Button>
  </div>
)
