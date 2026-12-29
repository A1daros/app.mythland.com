import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'
import type { FigurineSort } from '@/features/catalog'
import {
  DEFAULT_SORT,
  filterGroups,
  parseCatalogParams,
  toQuery,
  type FilterGroup,
} from '../catalogParams'

// Updates change only their own keys, so other parameters (UTM tags from social links) stay in the URL.
export const useCatalogParams = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const search = searchParams.toString()

  const params = useMemo(() => parseCatalogParams(new URLSearchParams(search)), [search])
  const query = useMemo(() => toQuery(params), [params])

  const filterCount =
    filterGroups.reduce((sum, group) => sum + params[group].length, 0) + (params.inStock ? 1 : 0)
  const hasFilters = filterCount > 0

  const update = useCallback(
    (change: (next: URLSearchParams) => void) =>
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current)
          change(next)
          return next
        },
        { preventScrollReset: true },
      ),
    [setSearchParams],
  )

  const toggle = useCallback(
    (group: FilterGroup, value: string) =>
      update((next) => {
        const values = parseCatalogParams(next)[group]
        next.delete(group)
        const toggled = values.includes(value)
          ? values.filter((item) => item !== value)
          : [...values, value]
        toggled.forEach((item) => next.append(group, item))
      }),
    [update],
  )

  const setInStock = useCallback(
    (inStock: boolean) =>
      update((next) => (inStock ? next.set('inStock', 'true') : next.delete('inStock'))),
    [update],
  )

  const setSort = useCallback(
    (sort: FigurineSort) =>
      update((next) => (sort === DEFAULT_SORT ? next.delete('sort') : next.set('sort', sort))),
    [update],
  )

  const reset = useCallback(
    () =>
      update((next) => {
        filterGroups.forEach((group) => next.delete(group))
        next.delete('inStock')
      }),
    [update],
  )

  return { params, query, filterCount, hasFilters, toggle, setInStock, setSort, reset }
}
