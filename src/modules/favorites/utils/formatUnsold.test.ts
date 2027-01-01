import { expect, it } from 'vitest'
import { formatUnsold } from './formatUnsold'

it.each([
  [1, 'Одну фігурку зняли з продажу, тому її немає у списку.'],
  [3, '3 фігурки зняли з продажу, тому їх немає у списку.'],
  [5, '5 фігурок зняли з продажу, тому їх немає у списку.'],
  [21, '21 фігурку зняли з продажу, тому їх немає у списку.'],
])('describes %i unsold figurines', (count, text) => {
  expect(formatUnsold(count)).toBe(text)
})
