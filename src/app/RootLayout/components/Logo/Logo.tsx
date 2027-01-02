import clsx from 'clsx'
import { Link, type LinkProps } from 'react-router'
import styles from './Logo.module.scss'

type LogoProps = Pick<LinkProps, 'className' | 'onClick'>

export const Logo = ({ className, onClick }: LogoProps) => (
  <Link to="/" className={clsx(styles.logo, className)} onClick={onClick}>
    MythLand
  </Link>
)
