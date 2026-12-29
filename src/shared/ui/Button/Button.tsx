import type { ComponentProps, Ref } from 'react'
import { Link, type LinkProps } from 'react-router'
import { buttonClassName, type ButtonStyleProps } from './buttonClassName'

type ButtonProps = ButtonStyleProps & ComponentProps<'button'>

export const Button = ({ variant, size, className, type = 'button', ...props }: ButtonProps) => (
  <button type={type} className={buttonClassName({ variant, size, className })} {...props} />
)

type ButtonLinkProps = ButtonStyleProps & LinkProps & { ref?: Ref<HTMLAnchorElement> }

export const ButtonLink = ({ variant, size, className, ...props }: ButtonLinkProps) => (
  <Link className={buttonClassName({ variant, size, className })} {...props} />
)
