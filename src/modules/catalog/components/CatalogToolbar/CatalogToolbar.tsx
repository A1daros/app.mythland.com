import { figurineSortSchema, type FigurineSort } from '@/features/catalog'
import { pluralize } from '@/shared/lib'
import { Spinner } from '@/shared/ui/Loader'
import { Select } from '@/shared/ui/Select'
import styles from './CatalogToolbar.module.scss'

const sortNames: Record<FigurineSort, string> = {
  new: 'Спочатку нові',
  'price-asc': 'Спочатку дешевші',
  'price-desc': 'Спочатку дорожчі',
}

const formatTotal = (total: number) =>
  total === 0
    ? 'Нічого не знайдено'
    : `Знайдено ${total} ${pluralize(total, { one: 'фігурку', few: 'фігурки', many: 'фігурок' })}`

type CatalogToolbarProps = {
  total?: number
  isUpdating: boolean
  sort: FigurineSort
  onSortChange: (sort: FigurineSort) => void
}

export const CatalogToolbar = ({ total, isUpdating, sort, onSortChange }: CatalogToolbarProps) => (
  <div className={styles.toolbar}>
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
