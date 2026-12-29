import { pluralize } from '@/shared/lib'

export const formatFigurines = (count: number) =>
  `${count} ${pluralize(count, { one: 'фігурку', few: 'фігурки', many: 'фігурок' })}`

export const formatTotal = (total: number) =>
  total === 0 ? 'Нічого не знайдено' : `Знайдено ${formatFigurines(total)}`
