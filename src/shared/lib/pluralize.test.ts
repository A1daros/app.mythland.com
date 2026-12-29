import { describe, expect, it } from 'vitest'
import { pluralize } from './pluralize'

const forms = { one: 'фігурка', few: 'фігурки', many: 'фігурок' }

describe('pluralize', () => {
  it.each([
    [0, 'фігурок'],
    [1, 'фігурка'],
    [3, 'фігурки'],
    [5, 'фігурок'],
    [11, 'фігурок'],
    [12, 'фігурок'],
    [21, 'фігурка'],
    [24, 'фігурки'],
    [111, 'фігурок'],
  ])('picks the form for %d', (count, expected) => {
    expect(pluralize(count, forms)).toBe(expected)
  })
})
