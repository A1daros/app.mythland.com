import clsx from 'clsx'
import styles from './Button.module.scss'

export type ButtonVariant = 'primary' | 'secondary' | 'text'
export type ButtonSize = 'md' | 'lg'

export type ButtonStyleProps = {
  variant?: ButtonVariant
  size?: ButtonSize
  className?: string
}

export const buttonClassName = ({
  variant = 'primary',
  size = 'md',
  className,
}: ButtonStyleProps) => clsx(styles.button, styles[variant], styles[size], className)
