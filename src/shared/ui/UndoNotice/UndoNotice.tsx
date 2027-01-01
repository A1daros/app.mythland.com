import { useEffect, useRef } from 'react'
import { Button } from '../Button'
import { Notice } from '../Notice'
import styles from './UndoNotice.module.scss'

type UndoMessageProps = {
  text: string
  onUndo: () => void
}

const UndoMessage = ({ text, onUndo }: UndoMessageProps) => {
  const undoRef = useRef<HTMLButtonElement>(null)

  // The clicked "remove" button is gone together with its item, so focus moves here instead of being lost.
  useEffect(() => {
    undoRef.current?.focus({ preventScroll: true })
  }, [])

  return (
    <Notice text={text}>
      <Button ref={undoRef} variant="text" onClick={onUndo}>
        Повернути
      </Button>
    </Notice>
  )
}

type UndoNoticeProps = {
  /** id tells two removals in a row apart, so each one gets the focus. */
  removed: { id: string; text: string } | null
  onUndo: () => void
}

// Render it also without a removed item: a live region must exist before its content appears.
export const UndoNotice = ({ removed, onUndo }: UndoNoticeProps) => (
  <div role="status" className={styles.status}>
    {removed && <UndoMessage key={removed.id} text={removed.text} onUndo={onUndo} />}
  </div>
)
