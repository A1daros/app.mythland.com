import { useQuery } from '@tanstack/react-query'
import { getFigurine } from '../api'
import { catalogKeys } from './useFigurines'

export const useFigurine = (slug: string) =>
  useQuery({
    queryKey: catalogKeys.figurine(slug),
    queryFn: () => getFigurine(slug),
  })
