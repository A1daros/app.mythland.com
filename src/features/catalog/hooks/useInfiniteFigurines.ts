import {
  keepPreviousData,
  useInfiniteQuery,
  useQueryClient,
  type InfiniteData,
} from '@tanstack/react-query'
import { useCallback } from 'react'
import { getFigurines } from '../api'
import type { FigurineList, FigurineQuery } from '../schemas'
import { catalogKeys } from './useFigurines'

type InfiniteFigurineQuery = Omit<FigurineQuery, 'page'>

const selectFigurines = ({ pages }: InfiniteData<FigurineList>) => {
  const { total, facets } = pages[pages.length - 1]
  // A figurine added between two requests shifts the pages, so the next one can repeat an item.
  const byId = new Map(pages.flatMap(({ items }) => items).map((item) => [item.id, item]))
  return { items: [...byId.values()], total, facets }
}

// The previous list stays on screen while a new query loads (isPlaceholderData), so the grid does not jump.
export const useInfiniteFigurines = (query: InfiniteFigurineQuery) =>
  useInfiniteQuery({
    queryKey: catalogKeys.figurineInfiniteList(query),
    queryFn: ({ pageParam }) => getFigurines({ ...query, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: ({ page, limit, total }) => (page * limit < total ? page + 1 : undefined),
    placeholderData: keepPreviousData,
    select: selectFigurines,
  })

// The cache keeps every loaded page of a list. Forgetting the lists that are off screen makes
// a filter that is switched back on start from its first page again.
export const useForgetHiddenFigurineLists = () => {
  const queryClient = useQueryClient()

  return useCallback(
    () =>
      queryClient.removeQueries({
        queryKey: catalogKeys.figurineInfiniteLists(),
        type: 'inactive',
      }),
    [queryClient],
  )
}
