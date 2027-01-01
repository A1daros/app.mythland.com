import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type FavoritesState = {
  ids: string[]
  toggle: (figurineId: string) => void
  remove: (figurineIds: string[]) => void
  /** Puts a removed figurine back at its old position. */
  restore: (figurineId: string, index: number) => void
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set) => ({
      ids: [],
      toggle: (figurineId) =>
        set((state) => ({
          ids: state.ids.includes(figurineId)
            ? state.ids.filter((id) => id !== figurineId)
            : [...state.ids, figurineId],
        })),
      remove: (figurineIds) =>
        set((state) => ({ ids: state.ids.filter((id) => !figurineIds.includes(id)) })),
      restore: (figurineId, index) =>
        set((state) => ({ ids: state.ids.toSpliced(index, 0, figurineId) })),
    }),
    { name: 'mythland-favorites' },
  ),
)

export const useIsFavorite = (figurineId: string) =>
  useFavoritesStore((state) => state.ids.includes(figurineId))

export const useFavoritesCount = () => useFavoritesStore((state) => state.ids.length)
