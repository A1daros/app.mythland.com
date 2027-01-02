import type { ReactNode } from 'react'
import { figurineSortSchema, type FigurineSort } from '@/features/catalog'
import { Spinner } from '@/shared/ui/Loader'
import { Select } from '@/shared/ui/Select'
import { formatTotal } from '../../utils/formatTotal'
import styles from './CatalogToolbar.module.scss'

// Short, because on phones the select is only half a row wide.
const sortNames: Record<FigurineSort, string> = {
  new: 'Новинки',
  'price-asc': 'Дешевші',
  'price-desc': 'Дорожчі',
}

type CatalogToolbarProps = {
  filtersButton: ReactNode
  total?: number
  isUpdating: boolean
  sort: FigurineSort
  onSortChange: (sort: FigurineSort) => void
}

export const CatalogToolbar = ({
  filtersButton,
  total,
  isUpdating,
  sort,
  onSortChange,
}: CatalogToolbarProps) => (
  <div className={styles.toolbar}>
    <div className={styles.filters}>{filtersButton}</div>
    {/* Always rendered: screen readers announce changes only in a live region that already exists. */}
    <p aria-live="polite" className={styles.status}>
      {isUpdating && (
        <>
          <Spinner size="sm" />
          Оновлюємо результати…
        </>
      )}
      {!isUpdating && total !== undefined && formatTotal(total)}
    </p>
    <Select
      label="Сортування"
      compact
      className={styles.sort}
      value={sort}
      onChange={(event) => onSortChange(figurineSortSchema.parse(event.target.value))}
    >
      {figurineSortSchema.options.map((value) => (
        <option key={value} value={value}>
          {sortNames[value]}
        </option>
      ))}
    </Select>
  </div>
)
