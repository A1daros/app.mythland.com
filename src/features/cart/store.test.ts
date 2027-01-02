import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { MAX_ITEM_QUANTITY, useCartStore, useIsInCart } from './store'

describe('cart store', () => {
  it('adds a new item with quantity 1 and increments it on repeat', () => {
    const { add } = useCartStore.getState()

    add('fig-1', 'small')
    add('fig-1', 'small')
    add('fig-2', 'small')

    expect(useCartStore.getState().items).toEqual([
      { figurineId: 'fig-1', variantId: 'small', quantity: 2 },
      { figurineId: 'fig-2', variantId: 'small', quantity: 1 },
    ])
  })

  it('keeps variants of the same figurine as separate items', () => {
    const { add } = useCartStore.getState()

    add('fig-1', 'small')
    add('fig-1', 'large')

    expect(useCartStore.getState().items).toHaveLength(2)
  })

  it('stores only identifiers and quantities, never prices', () => {
    useCartStore.getState().add('fig-1', 'small')

    expect(Object.keys(useCartStore.getState().items[0]).sort()).toEqual([
      'figurineId',
      'quantity',
      'variantId',
    ])
  })

  it('changes the quantity of one variant only', () => {
    const { add, setQuantity } = useCartStore.getState()
    add('fig-1', 'small')
    add('fig-1', 'large')

    setQuantity('fig-1', 'large', 5)

    expect(useCartStore.getState().items.map(({ quantity }) => quantity)).toEqual([1, 5])
  })

  it('never holds more of one variant than the limit', () => {
    const { add, setQuantity } = useCartStore.getState()
    add('fig-1', 'small')

    setQuantity('fig-1', 'small', MAX_ITEM_QUANTITY + 5)
    expect(useCartStore.getState().items[0].quantity).toBe(MAX_ITEM_QUANTITY)

    add('fig-1', 'small')
    expect(useCartStore.getState().items[0].quantity).toBe(MAX_ITEM_QUANTITY)
  })

  it('removes one variant and puts it back at the same position', () => {
    const { add, remove, restore } = useCartStore.getState()
    add('fig-1', 'small')
    add('fig-1', 'large')
    add('fig-2', 'small')
    const before = useCartStore.getState().items

    remove('fig-1', 'large')
    expect(useCartStore.getState().items).toEqual([before[0], before[2]])

    restore(before[1], 1)
    expect(useCartStore.getState().items).toEqual(before)
  })

  it('reports whether any variant of a figurine is in the cart', () => {
    const { result } = renderHook(() => useIsInCart('fig-1'))
    expect(result.current).toBe(false)

    act(() => useCartStore.getState().add('fig-1', 'large'))

    expect(result.current).toBe(true)
  })

  it('drops items without a variant from a cart saved by an older version', async () => {
    const withVariant = { figurineId: 'fig-1', variantId: 'small', quantity: 2 }
    localStorage.setItem(
      'mythland-cart',
      JSON.stringify({
        state: { items: [withVariant, { figurineId: 'fig-2', variantId: null, quantity: 1 }] },
        version: 0,
      }),
    )

    await useCartStore.persist.rehydrate()

    expect(useCartStore.getState().items).toEqual([withVariant])
  })

  it('cuts quantities over the limit in a cart saved by an older version', async () => {
    const item = { figurineId: 'fig-1', variantId: 'small', quantity: 999 }
    localStorage.setItem('mythland-cart', JSON.stringify({ state: { items: [item] }, version: 1 }))

    await useCartStore.persist.rehydrate()

    expect(useCartStore.getState().items).toEqual([{ ...item, quantity: MAX_ITEM_QUANTITY }])
  })
})
