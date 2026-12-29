import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getFigurines } from '../api'
import type { FigurineQuery } from '../schemas'

export const catalogKeys = {
  all: ['catalog'] as const,
  figurines: () => [...catalogKeys.all, 'figurines'] as const,
  figurineList: (query: FigurineQuery) => [...catalogKeys.figurines(), query] as const,
}

// The previous list stays on screen while a new query loads (isPlaceholderData), so the grid does not jump.
export const useFigurines = (query: FigurineQuery = {}) =>
  useQuery({
    queryKey: catalogKeys.figurineList(query),
    queryFn: () => getFigurines(query),
    placeholderData: keepPreviousData,
  })
