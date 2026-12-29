import clsx from 'clsx'
import { useId, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import styles from './Checkbox.module.scss'

type CheckboxProps = Omit<ComponentPropsWithoutRef<'input'>, 'type'> & {
  label: ReactNode
  count?: number
}

// The whole row is the click target, but only the text names the box: the count is its description,
// so it is announced as "Грецький", not "Грецький 5".
export const Checkbox = ({ label, count, className, ...props }: CheckboxProps) => {
  const id = useId()
  const labelId = `${id}-label`
  const countId = `${id}-count`

  return (
    <label className={clsx(styles.checkbox, className)}>
      <input
        type="checkbox"
        className={styles.input}
        aria-labelledby={labelId}
        aria-describedby={count === undefined ? undefined : countId}
        {...props}
      />
      <span id={labelId} className={styles.label}>
        {label}
      </span>
      {count !== undefined && (
        <span id={countId} className={styles.count}>
          {count}
        </span>
      )}
    </label>
  )
}
