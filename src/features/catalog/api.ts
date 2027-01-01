import { apiRequest } from '@/shared/api'
import { figurineDetailsSchema, figurineListSchema, type FigurineQuery } from './schemas'

// A filter with several values repeats its key (?pantheon=greek&pantheon=norse).
const toSearchParams = ({
  id,
  pantheon,
  type,
  size,
  inStock,
  sort,
  page,
  limit,
}: FigurineQuery) => {
  const params = new URLSearchParams()
  id?.forEach((value) => params.append('id', value))
  pantheon?.forEach((value) => params.append('pantheon', value))
  type?.forEach((value) => params.append('type', value))
  size?.forEach((value) => params.append('size', value))
  if (inStock) params.set('inStock', 'true')
  if (sort) params.set('sort', sort)
  if (page) params.set('page', String(page))
  if (limit) params.set('limit', String(limit))
  return params
}

export const getFigurines = (query: FigurineQuery = {}) => {
  const search = toSearchParams(query).toString()
  return apiRequest(search ? `/figurines?${search}` : '/figurines', figurineListSchema)
}

export const getFigurine = (slug: string) =>
  apiRequest(`/figurines/${encodeURIComponent(slug)}`, figurineDetailsSchema)
