export type PluralForms = { one: string; few: string; many: string }

const rules = new Intl.PluralRules('uk-UA')

export const pluralize = (count: number, { one, few, many }: PluralForms) => {
  const rule = rules.select(count)
  if (rule === 'one') return one
  if (rule === 'few') return few
  return many
}
