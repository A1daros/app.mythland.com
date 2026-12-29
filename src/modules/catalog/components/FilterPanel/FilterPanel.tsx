import { Button } from '@/shared/ui/Button'
import { FilterFields, type FilterFieldsProps } from '../FilterFields'
import styles from './FilterPanel.module.scss'

type FilterPanelProps = FilterFieldsProps & {
  hasFilters: boolean
  onReset: () => void
}

export const FilterPanel = ({ hasFilters, onReset, ...fields }: FilterPanelProps) => (
  <aside aria-labelledby="filters-title" className={styles.panel}>
    <div className={styles.header}>
      <h2 id="filters-title" className={styles.title}>
        Фільтри
      </h2>
      {hasFilters && (
        <Button variant="text" onClick={onReset}>
          Скинути
        </Button>
      )}
    </div>
    <FilterFields {...fields} />
  </aside>
)
