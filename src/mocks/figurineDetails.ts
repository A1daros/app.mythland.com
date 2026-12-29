import type { FigurineDetails, FigurineVariant } from '@/features/catalog'
import { figurines } from './data/figurines'
import { figurineTexts } from './data/figurineTexts'

const TALLEST_PAINTED = 25
const PAINTING_PRICE = 600
const SIZE_STEP_PRICE = 400

const photoViews = ['спереду', 'збоку', 'ззаду', 'деталь']

const heightsBetween = (from: number, to: number) => [
  ...new Set([from, ...(from < 20 && to > 20 ? [20] : []), to]),
]

export const findFigurineDetails = (slug: string): FigurineDetails | undefined => {
  const summary = figurines.find((figurine) => figurine.slug === slug)
  if (!summary) return undefined

  const { id, name, pantheon, characterType, priceFrom, heightCm, image } = summary
  const heights = heightsBetween(heightCm.from, heightCm.to)

  const variants = heights.flatMap((height, step): FigurineVariant[] => {
    const isCheapest = step === 0
    const amount = priceFrom.amount + step * SIZE_STEP_PRICE
    const unpainted: FigurineVariant = {
      id: `${id}-${height}-unpainted`,
      options: { height: String(height), finish: 'unpainted' },
      // The catalog shows the price of the cheapest variant, with its discount.
      price: isCheapest ? priceFrom : { amount, oldAmount: null, discountPercent: null },
      availability: isCheapest ? summary.availability : 'made_to_order',
    }
    if (height > TALLEST_PAINTED) return [unpainted]

    return [
      unpainted,
      {
        id: `${id}-${height}-painted`,
        options: { height: String(height), finish: 'painted' },
        price: { amount: amount + PAINTING_PRICE, oldAmount: null, discountPercent: null },
        availability: 'made_to_order',
      },
    ]
  })

  return {
    id,
    slug,
    name,
    pantheon,
    characterType,
    ...figurineTexts[slug],
    description: [
      'Нефарбована фігурка має рівний колір матеріалу й підходить тим, хто хоче розфарбувати її власноруч.',
      'Розфарбовану ми вкриваємо фарбою вручну, тому кожна трохи відрізняється.',
    ],
    images: photoViews.map((view) => ({ url: image.url, alt: `${image.alt}, ${view}` })),
    options: [
      {
        name: 'height',
        label: 'Висота',
        values: heights.map((height) => ({ value: String(height), label: `${height} см` })),
      },
      {
        name: 'finish',
        label: 'Виконання',
        values: [
          { value: 'unpainted', label: 'Нефарбована' },
          { value: 'painted', label: 'Розфарбована вручну' },
        ],
      },
    ],
    variants,
  }
}
