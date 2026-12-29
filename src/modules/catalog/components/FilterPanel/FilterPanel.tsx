import type { FigurineFacets } from '@/features/catalog'
import { Button } from '@/shared/ui/Button'
import { Checkbox } from '@/shared/ui/Checkbox'
import { filterGroups, type CatalogParams, type FilterGroup } from '../../catalogParams'
import styles from './FilterPanel.module.scss'

const groupNames: Record<FilterGroup, string> = {
  pantheon: 'Пантеон',
  type: 'Тип персонажа',
  size: 'Висота',
}

type FilterPanelProps = {
  params: CatalogParams
  facets?: FigurineFacets
  hasFilters: boolean
  onToggle: (group: FilterGroup, value: string) => void
  onInStockChange: (inStock: boolean) => void
  onReset: () => void
}

export const FilterPanel = ({
  params,
  facets,
  hasFilters,
  onToggle,
  onInStockChange,
  onReset,
}: FilterPanelProps) => (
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

    {facets && (
      <div className={styles.groups}>
        {filterGroups.map((group) => (
          <fieldset key={group} className={styles.group}>
            <legend className={styles.legend}>{groupNames[group]}</legend>
            {facets[group].map(({ value, label, count }) => {
              const checked = params[group].includes(value)

              return (
                <Checkbox
                  key={value}
                  label={label}
                  count={count}
                  checked={checked}
                  // A checked option stays enabled at zero, so it can always be unchecked.
                  disabled={count === 0 && !checked}
                  onChange={() => onToggle(group, value)}
                />
              )
            })}
          </fieldset>
        ))}
      </div>
    )}

    <Checkbox
      label="Лише в наявності"
      className={styles.inStock}
      checked={params.inStock}
      onChange={(event) => onInStockChange(event.target.checked)}
    />
  </aside>
)
