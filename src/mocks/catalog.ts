import type { FacetOption, FigurineList, FigurineSummary } from '@/features/catalog'
import { figurines } from './data/figurines'

const DEFAULT_LIMIT = 12

type FacetKey = 'pantheon' | 'type' | 'size'
type Filters = Record<FacetKey, string[]> & { id: string[]; inStock: boolean }
type OptionDef = Omit<FacetOption, 'count'>

const pantheonOptions: OptionDef[] = [
  { value: 'greek', label: 'Грецький' },
  { value: 'norse', label: 'Скандинавський' },
  { value: 'egyptian', label: 'Єгипетський' },
]

const typeOptions: OptionDef[] = [
  { value: 'god', label: 'Бог' },
  { value: 'goddess', label: 'Богиня' },
  { value: 'hero', label: 'Герой' },
  { value: 'heroine', label: 'Героїня' },
]

const sizeBuckets = [
  { value: 'small', label: 'До 15 см', min: 0, max: 15 },
  { value: 'medium', label: '15–25 см', min: 15, max: 25 },
  { value: 'large', label: 'Понад 25 см', min: 26, max: Infinity },
]

// A figurine fits a size bucket when any of its sizes falls into it.
const fitsSize = ({ heightCm }: FigurineSummary, value: string) => {
  const bucket = sizeBuckets.find((item) => item.value === value)
  return bucket !== undefined && heightCm.from <= bucket.max && heightCm.to >= bucket.min
}

const matchers: Record<FacetKey, (figurine: FigurineSummary, value: string) => boolean> = {
  pantheon: (figurine, value) => figurine.pantheon === value,
  type: (figurine, value) => figurine.characterType === value,
  size: fitsSize,
}

const facetKeys = Object.keys(matchers) as FacetKey[]

// Values of one group are joined with OR, groups with AND. `skip` leaves one group out,
// so a facet counts its options against the other groups only.
const matches = (figurine: FigurineSummary, filters: Filters, skip?: FacetKey) =>
  facetKeys.every(
    (key) =>
      key === skip ||
      filters[key].length === 0 ||
      filters[key].some((value) => matchers[key](figurine, value)),
  ) &&
  (filters.id.length === 0 || filters.id.includes(figurine.id)) &&
  (!filters.inStock || figurine.availability === 'in_stock')

const facet = (key: FacetKey, options: OptionDef[], filters: Filters): FacetOption[] =>
  options.map(({ value, label }) => ({
    value,
    label,
    count: figurines.filter(
      (figurine) => matches(figurine, filters, key) && matchers[key](figurine, value),
    ).length,
  }))

const positiveInt = (raw: string | null, fallback: number) => {
  const value = Number(raw)
  return raw !== null && Number.isInteger(value) && value > 0 ? value : fallback
}

const sortFigurines = (items: FigurineSummary[], sort: string | null) => {
  if (sort === 'price-asc') return items.toSorted((a, b) => a.priceFrom.amount - b.priceFrom.amount)
  if (sort === 'price-desc')
    return items.toSorted((a, b) => b.priceFrom.amount - a.priceFrom.amount)
  return items
}

export const queryFigurines = (params: URLSearchParams): FigurineList => {
  const filters: Filters = {
    id: params.getAll('id'),
    pantheon: params.getAll('pantheon'),
    type: params.getAll('type'),
    size: params.getAll('size'),
    inStock: params.get('inStock') === 'true',
  }
  const page = positiveInt(params.get('page'), 1)
  const limit = positiveInt(params.get('limit'), DEFAULT_LIMIT)
  const found = sortFigurines(
    figurines.filter((figurine) => matches(figurine, filters)),
    params.get('sort'),
  )

  return {
    items: found.slice((page - 1) * limit, page * limit),
    total: found.length,
    page,
    limit,
    facets: {
      pantheon: facet('pantheon', pantheonOptions, filters),
      type: facet('type', typeOptions, filters),
      size: facet(
        'size',
        sizeBuckets.map(({ value, label }) => ({ value, label })),
        filters,
      ),
    },
  }
}
