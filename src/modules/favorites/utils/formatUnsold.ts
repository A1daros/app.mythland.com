import { pluralize } from '@/shared/lib'

export const formatUnsold = (count: number) =>
  count === 1
    ? 'Одну фігурку зняли з продажу, тому її немає у списку.'
    : `${count} ${pluralize(count, { one: 'фігурку', few: 'фігурки', many: 'фігурок' })} зняли з продажу, тому їх немає у списку.`
