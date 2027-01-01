import { MinusIcon, PlusIcon } from '@/shared/ui/icons'
import styles from './QuantityStepper.module.scss'

type QuantityStepperProps = {
  label: string
  value: number
  onChange: (value: number) => void
  className?: string
}

export const QuantityStepper = ({ label, value, onChange, className }: QuantityStepperProps) => {
  const isMin = value <= 1

  return (
    <div role="group" aria-label={label} className={className}>
      <div className={styles.stepper}>
        {/* aria-disabled, not disabled: the button keeps keyboard focus when the value reaches 1. */}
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
          onClick={() => onChange(value + 1)}
        >
          <PlusIcon size={18} />
        </button>
      </div>
    </div>
  )
}
