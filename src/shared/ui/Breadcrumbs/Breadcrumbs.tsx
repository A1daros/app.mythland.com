import clsx from 'clsx'
import { Fragment } from 'react'
import { Link } from 'react-router'
import styles from './Breadcrumbs.module.scss'

export type BreadcrumbItem = {
  label: string
  to?: string
}

type BreadcrumbsProps = {
  items: BreadcrumbItem[]
  className?: string
}

// The last item is the current page: it is plain text with aria-current, even if it has a `to`.
export const Breadcrumbs = ({ items, className }: BreadcrumbsProps) => (
  <nav aria-label="Хлібні крихти" className={clsx(styles.breadcrumbs, className)}>
    <ol className={styles.list}>
      {items.map((item, index) => {
        const isCurrent = index === items.length - 1

        return (
          <Fragment key={`${index}-${item.label}`}>
            {index > 0 && <li aria-hidden="true">/</li>}
            <li aria-current={isCurrent ? 'page' : undefined}>
              {isCurrent || !item.to ? (
                item.label
              ) : (
                <Link to={item.to} className={styles.link}>
                  {item.label}
                </Link>
              )}
            </li>
          </Fragment>
        )
      })}
    </ol>
  </nav>
)
