import clsx from 'clsx'
import { useId, type ComponentPropsWithoutRef } from 'react'
import { ChevronDownIcon } from '../icons'
import styles from './Select.module.scss'

type SelectProps = ComponentPropsWithoutRef<'select'> & {
  label: string
  /** Below lg: hides the label visually and stretches the control. */
  compact?: boolean
}

// A native select keeps the platform picker on phones and full keyboard support for free.
export const Select = ({
  label,
  compact = false,
  className,
  id,
  children,
  ...props
}: SelectProps) => {
  const generatedId = useId()
  const selectId = id ?? generatedId

  return (
    <div className={clsx(styles.field, compact && styles.compact, className)}>
      <label htmlFor={selectId} className={styles.label}>
        {label}
      </label>
      <div className={styles.control}>
        <select id={selectId} className={styles.select} {...props}>
          {children}
        </select>
        <ChevronDownIcon size={18} className={styles.icon} />
      </div>
    </div>
  )
}
