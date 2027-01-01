import { useEffect, useRef } from 'react'
import { Button } from '@/shared/ui/Button'
import styles from './RemovedNotice.module.scss'

type RemovedNoticeProps = {
  name: string
  onUndo: () => void
}

export const RemovedNotice = ({ name, onUndo }: RemovedNoticeProps) => {
  const undoRef = useRef<HTMLButtonElement>(null)

  // The clicked "remove" button is gone together with its row, so focus moves here instead of being lost.
  useEffect(() => {
    undoRef.current?.focus({ preventScroll: true })
  }, [])

  return (
    <div className={styles.notice}>
      <p className={styles.text}>«{name}» прибрано з кошика.</p>
      <Button ref={undoRef} variant="text" onClick={onUndo}>
        Повернути
      </Button>
    </div>
  )
}
