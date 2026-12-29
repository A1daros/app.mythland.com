import type { FigurineFacets } from '@/features/catalog'
import { Checkbox } from '@/shared/ui/Checkbox'
import { filterGroups, type CatalogParams, type FilterGroup } from '../../catalogParams'
import styles from './FilterFields.module.scss'

const groupNames: Record<FilterGroup, string> = {
  pantheon: 'Пантеон',
  type: 'Тип персонажа',
  size: 'Висота',
}

export type FilterFieldsProps = {
  params: CatalogParams
  facets?: FigurineFacets
  onToggle: (group: FilterGroup, value: string) => void
  onInStockChange: (inStock: boolean) => void
}

export const FilterFields = ({ params, facets, onToggle, onInStockChange }: FilterFieldsProps) => (
  <div className={styles.fields}>
    {facets &&
      filterGroups.map((group) => (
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

    <Checkbox
      label="Лише в наявності"
      className={styles.inStock}
      checked={params.inStock}
      onChange={(event) => onInStockChange(event.target.checked)}
    />
  </div>
)
