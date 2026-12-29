import { useId } from 'react'
import type { FigurineOption } from '@/features/catalog'
import styles from './OptionPicker.module.scss'

type OptionPickerProps = {
  option: FigurineOption
  selected: string
  isAvailable: (value: string) => boolean
  /** What the unavailable values do not go with, for example "30 см". */
  conflict: string
  onSelect: (value: string) => void
}

export const OptionPicker = ({
  option,
  selected,
  isAvailable,
  conflict,
  onSelect,
}: OptionPickerProps) => {
  const id = useId()
  const unavailable = option.values.filter(({ value }) => !isAvailable(value))
  const selectedLabel = option.values.find(({ value }) => value === selected)?.label

  return (
    <fieldset
      className={styles.picker}
      aria-describedby={unavailable.length > 0 ? `${id}-note` : undefined}
    >
      <legend className={styles.legend}>
        {option.label}: <strong>{selectedLabel}</strong>
      </legend>
      <div className={styles.values}>
        {option.values.map(({ value, label }) => (
          <label key={value} className={styles.value}>
            <input
              type="radio"
              className={styles.input}
              name={id}
              value={value}
              checked={value === selected}
              disabled={!isAvailable(value)}
              onChange={() => onSelect(value)}
            />
            {label}
          </label>
        ))}
      </div>
      {unavailable.length > 0 && (
        <p id={`${id}-note`} className={styles.note}>
          Недоступно для «{conflict}»: {unavailable.map(({ label }) => label).join(', ')}
        </p>
      )}
    </fieldset>
  )
}
