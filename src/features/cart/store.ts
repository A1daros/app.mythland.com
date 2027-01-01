import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// Only identifiers and quantities: prices always come fresh from the API (see CLAUDE.md).
export type CartItem = {
  figurineId: string
  variantId: string
  quantity: number
}

type CartState = {
  items: CartItem[]
  add: (figurineId: string, variantId: string) => void
  setQuantity: (figurineId: string, variantId: string, quantity: number) => void
  remove: (figurineId: string, variantId: string) => void
  removeFigurine: (figurineId: string) => void
  /** Puts a removed item back at its old position. */
  restore: (item: CartItem, index: number) => void
}

const isSameItem = (item: CartItem, figurineId: string, variantId: string) =>
  item.figurineId === figurineId && item.variantId === variantId

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      add: (figurineId, variantId) =>
        set((state) => {
          const existing = state.items.find((item) => isSameItem(item, figurineId, variantId))
          if (!existing) {
            return { items: [...state.items, { figurineId, variantId, quantity: 1 }] }
          }
          return {
            items: state.items.map((item) =>
              item === existing ? { ...item, quantity: item.quantity + 1 } : item,
            ),
          }
        }),
      setQuantity: (figurineId, variantId, quantity) =>
        set((state) => ({
          items: state.items.map((item) =>
            isSameItem(item, figurineId, variantId) ? { ...item, quantity } : item,
          ),
        })),
      remove: (figurineId, variantId) =>
        set((state) => ({
          items: state.items.filter((item) => !isSameItem(item, figurineId, variantId)),
        })),
      removeFigurine: (figurineId) =>
        set((state) => ({
          items: state.items.filter((item) => item.figurineId !== figurineId),
        })),
      restore: (item, index) => set((state) => ({ items: state.items.toSpliced(index, 0, item) })),
    }),
    {
      name: 'mythland-cart',
      version: 1,
      // Version 0 could hold items without a variant, which have no price and cannot be ordered.
      migrate: (persisted) => {
        const { items } = persisted as { items: (CartItem | { variantId: null })[] }
        return { items: items.filter((item) => item.variantId !== null) } as CartState
      },
    },
  ),
)

export const useCartCount = () =>
  useCartStore((state) => state.items.reduce((total, item) => total + item.quantity, 0))

export const useIsInCart = (figurineId: string) =>
  useCartStore((state) => state.items.some((item) => item.figurineId === figurineId))

export const useIsVariantInCart = (figurineId: string, variantId: string) =>
  useCartStore((state) =>
    state.items.some((item) => item.figurineId === figurineId && item.variantId === variantId),
  )
