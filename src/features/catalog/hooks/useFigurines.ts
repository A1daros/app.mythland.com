import { useQuery } from '@tanstack/react-query'
import { getFigurines } from '../api'
import type { FigurineQuery } from '../schemas'

export const catalogKeys = {
  all: ['catalog'] as const,
  figurines: () => [...catalogKeys.all, 'figurines'] as const,
  figurineList: (query: FigurineQuery) => [...catalogKeys.figurines(), query] as const,
  figurineInfiniteLists: () => [...catalogKeys.figurines(), 'infinite'] as const,
  figurineInfiniteList: (query: FigurineQuery) =>
    [...catalogKeys.figurineInfiniteLists(), query] as const,
  figurine: (slug: string) => [...catalogKeys.all, 'figurine', slug] as const,
}

export const useFigurines = (query: FigurineQuery = {}, { enabled = true } = {}) =>
  useQuery({
    queryKey: catalogKeys.figurineList(query),
    queryFn: () => getFigurines(query),
    enabled,
  })
