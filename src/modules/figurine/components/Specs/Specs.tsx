import type { FigurineDetails, FigurineVariant } from '@/features/catalog'
import { getCharacterTypeName, getPantheonName } from '@/features/lore'
import { getOptionLabel } from '../../utils/variants'
import styles from './Specs.module.scss'

type SpecsProps = {
  figurine: FigurineDetails
  variant: FigurineVariant
}

export const Specs = ({ figurine, variant }: SpecsProps) => {
  const specs = [
    { label: 'Пантеон', value: getPantheonName(figurine.pantheon) },
    { label: 'Тип персонажа', value: getCharacterTypeName(figurine.characterType) },
    ...figurine.options.map((option) => ({
      label: option.label,
      value: getOptionLabel(option, variant),
    })),
  ]

  return (
    <div className={styles.specs}>
      <section className={styles.column} aria-labelledby="specs-title">
        <h2 id="specs-title" className={styles.title}>
          Характеристики
        </h2>
        <dl>
          {specs.map(({ label, value }) => (
            <div key={label} className={styles.row}>
              <dt className={styles.label}>{label}</dt>
              <dd className={styles.value}>{value}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className={styles.column} aria-labelledby="about-title">
        <h2 id="about-title" className={styles.title}>
          Про фігурку
        </h2>
        {figurine.description.map((paragraph) => (
          <p key={paragraph} className={styles.text}>
            {paragraph}
          </p>
        ))}
      </section>
    </div>
  )
}
