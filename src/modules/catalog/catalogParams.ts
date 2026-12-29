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

export const parseCatalogParams = (search: URLSearchParams): CatalogParams =>
  catalogParamsSchema.parse({
    pantheon: search.getAll('pantheon'),
    type: search.getAll('type'),
    size: search.getAll('size'),
    inStock: search.get('inStock') ?? undefined,
    sort: search.get('sort') ?? undefined,
  })

export const toQuery = ({ pantheon, type, size, inStock, sort }: CatalogParams): FigurineQuery => ({
  ...(pantheon.length > 0 && { pantheon }),
  ...(type.length > 0 && { type }),
  ...(size.length > 0 && { size }),
  ...(inStock && { inStock }),
  ...(sort !== DEFAULT_SORT && { sort }),
})
