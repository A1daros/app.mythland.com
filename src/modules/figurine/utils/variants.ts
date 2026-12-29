import type { FigurineOption, FigurineVariant } from '@/features/catalog'

const matchesBefore = (
  variant: FigurineVariant,
  options: FigurineOption[],
  index: number,
  selected: FigurineVariant,
) => options.slice(0, index).every(({ name }) => variant.options[name] === selected.options[name])

// Earlier options lead: any height can be picked, and the finishes on offer depend on the height.
const findCandidates = (
  variants: FigurineVariant[],
  options: FigurineOption[],
  index: number,
  value: string,
  selected: FigurineVariant,
) =>
  variants.filter(
    (variant) =>
      variant.options[options[index].name] === value &&
      matchesBefore(variant, options, index, selected),
  )

export const isValueAvailable = (...args: Parameters<typeof findCandidates>) =>
  findCandidates(...args).length > 0

// Keeps as many of the later choices as possible: 20 cm painted → 30 cm gives 30 cm unpainted,
// because 30 cm painted is not sold.
export const pickVariant = (...args: Parameters<typeof findCandidates>) => {
  const [, options, index, , selected] = args
  const countKept = (variant: FigurineVariant) =>
    options.slice(index + 1).filter(({ name }) => variant.options[name] === selected.options[name])
      .length

  return findCandidates(...args).reduce(
    (best, variant) => (best && countKept(best) >= countKept(variant) ? best : variant),
    undefined as FigurineVariant | undefined,
  )
}

export const getOptionLabel = ({ name, values }: FigurineOption, variant: FigurineVariant) =>
  values.find(({ value }) => value === variant.options[name])?.label ?? variant.options[name]
