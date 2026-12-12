import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { z } from 'zod'
import { figurineSortSchema, type FigurineQuery, type FigurineSort } from '@/features/catalog'

export const filterGroups = ['pantheon', 'type', 'size'] as const
export type FilterGroup = (typeof filterGroups)[number]

export const DEFAULT_SORT: FigurineSort = 'new'

// Filter values are API slugs, so the URL check is only their shape: the API ignores slugs it does not know.
const slugSchema = z.string().regex(/^[a-z0-9-]+$/)

const listParamSchema = z
  .array(z.string())
  .transform((values) =>
    [...new Set(values)].filter((value) => slugSchema.safeParse(value).success),
  )

const catalogParamsSchema = z.object({
  pantheon: listParamSchema,
  type: listParamSchema,
  size: listParamSchema,
  inStock: z
    .string()
    .optional()
    .transform((value) => value === 'true'),
  sort: figurineSortSchema.catch(DEFAULT_SORT),
})

export type CatalogParams = z.infer<typeof catalogParamsSchema>

const parseCatalogParams = (search: URLSearchParams): CatalogParams =>
  catalogParamsSchema.parse({
    pantheon: search.getAll('pantheon'),
    type: search.getAll('type'),
    size: search.getAll('size'),
    inStock: search.get('inStock') ?? undefined,
    sort: search.get('sort') ?? undefined,
  })

const toQuery = ({ pantheon, type, size, inStock, sort }: CatalogParams): FigurineQuery => ({
  ...(pantheon.length > 0 && { pantheon }),
  ...(type.length > 0 && { type }),
  ...(size.length > 0 && { size }),
  ...(inStock && { inStock }),
  ...(sort !== DEFAULT_SORT && { sort }),
})

// Updates change only their own keys, so other parameters (UTM tags from social links) stay in the URL.
export const useCatalogParams = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const search = searchParams.toString()

  const params = useMemo(() => parseCatalogParams(new URLSearchParams(search)), [search])
  const query = useMemo(() => toQuery(params), [params])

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

  return { params, query, toggle, setInStock, setSort, reset }
}
