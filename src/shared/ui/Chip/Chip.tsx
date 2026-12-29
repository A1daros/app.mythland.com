import clsx from 'clsx'
import { CloseIcon } from '../icons'
import styles from './Chip.module.scss'

type ChipProps = {
  label: string
  onRemove: () => void
  removeLabel?: string
  className?: string
}

export const Chip = ({ label, onRemove, removeLabel, className }: ChipProps) => (
  <button
    type="button"
    className={clsx(styles.chip, className)}
    aria-label={removeLabel ?? `Прибрати «${label}»`}
    onClick={onRemove}
  >
    {label}
    <CloseIcon size={16} />
  </button>
)
