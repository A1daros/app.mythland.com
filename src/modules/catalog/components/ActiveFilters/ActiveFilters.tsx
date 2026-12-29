import type { FigurineFacets } from '@/features/catalog'
import { Button } from '@/shared/ui/Button'
import { Chip } from '@/shared/ui/Chip'
import { filterGroups, type CatalogParams, type FilterGroup } from '../../catalogParams'
import styles from './ActiveFilters.module.scss'

type ActiveFiltersProps = {
  params: CatalogParams
  facets: FigurineFacets
  onRemove: (group: FilterGroup, value: string) => void
  onInStockRemove: () => void
  onReset: () => void
}

export const ActiveFilters = ({
  params,
  facets,
  onRemove,
  onInStockRemove,
  onReset,
}: ActiveFiltersProps) => {
  const chips = filterGroups.flatMap((group) =>
    params[group].map((value) => ({
      key: `${group}-${value}`,
      // A slug from an old or mistyped link may be missing from the facets, but it still filters.
      label: facets[group].find((option) => option.value === value)?.label ?? value,
      onRemove: () => onRemove(group, value),
    })),
  )
  if (params.inStock) {
    chips.push({ key: 'inStock', label: 'Лише в наявності', onRemove: onInStockRemove })
  }

  return (
    <div className={styles.filters}>
      <ul aria-label="Вибрані фільтри" className={styles.list}>
        {chips.map(({ key, label, onRemove }) => (
          <li key={key}>
            <Chip label={label} removeLabel={`Прибрати фільтр «${label}»`} onRemove={onRemove} />
          </li>
        ))}
      </ul>
      <Button variant="text" onClick={onReset}>
        Скинути все
      </Button>
    </div>
  )
}
