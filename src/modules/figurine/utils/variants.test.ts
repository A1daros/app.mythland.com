import { describe, expect, it } from 'vitest'
import type { FigurineOption, FigurineVariant } from '@/features/catalog'
import { isValueAvailable, pickVariant } from './variants'

const option = (name: string, values: string[]): FigurineOption => ({
  name,
  label: name,
  values: values.map((value) => ({ value, label: value })),
})

const options = [
  option('height', ['15', '30']),
  option('finish', ['unpainted', 'painted']),
  option('material', ['resin', 'plastic']),
]

const variant = (height: string, finish: string, material: string): FigurineVariant => ({
  id: `${height}-${finish}-${material}`,
  options: { height, finish, material },
  price: { amount: 100, oldAmount: null, discountPercent: null },
  availability: 'in_stock',
})

const small = variant('15', 'painted', 'plastic')
const variants = [
  variant('15', 'unpainted', 'resin'),
  small,
  variant('30', 'unpainted', 'resin'),
  variant('30', 'unpainted', 'plastic'),
]

describe('isValueAvailable', () => {
  it('checks a value against the options before it only', () => {
    expect(isValueAvailable(variants, options, 0, '30', small)).toBe(true)
    expect(isValueAvailable(variants, options, 1, 'painted', small)).toBe(true)
    expect(isValueAvailable(variants, options, 1, 'painted', variants[2])).toBe(false)
  })
})

describe('pickVariant', () => {
  it('changes a later option when the exact combination is not sold, keeping the rest', () => {
    expect(pickVariant(variants, options, 0, '30', small)?.id).toBe('30-unpainted-plastic')
  })

  it('returns nothing for an unavailable value', () => {
    expect(pickVariant(variants, options, 1, 'painted', variants[2])).toBeUndefined()
  })
})
