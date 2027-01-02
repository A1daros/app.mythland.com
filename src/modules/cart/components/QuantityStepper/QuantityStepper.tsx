import { MinusIcon, PlusIcon } from '@/shared/ui/icons'
import styles from './QuantityStepper.module.scss'

type QuantityStepperProps = {
  label: string
  value: number
  max: number
  onChange: (value: number) => void
  className?: string
}

export const QuantityStepper = ({
  label,
  value,
  max,
  onChange,
  className,
}: QuantityStepperProps) => {
  const isMin = value <= 1
  const isMax = value >= max

  return (
    <div role="group" aria-label={label} className={className}>
      <div className={styles.stepper}>
        {/* aria-disabled, not disabled: the button keeps keyboard focus when the value reaches a limit. */}
        <button
          type="button"
          className={styles.button}
          aria-label="Зменшити кількість"
          aria-disabled={isMin}
          onClick={() => {
            if (!isMin) onChange(value - 1)
          }}
        >
          <MinusIcon size={18} />
        </button>
        <span className={styles.value} aria-live="polite">
          {value}
        </span>
        <button
          type="button"
          className={styles.button}
          aria-label="Збільшити кількість"
          aria-disabled={isMax}
          onClick={() => {
            if (!isMax) onChange(value + 1)
          }}
        >
          <PlusIcon size={18} />
        </button>
      </div>
      <p role="status" className={styles.limit}>
        {isMax && `Не більше ${max} шт.`}
      </p>
    </div>
  )
}
