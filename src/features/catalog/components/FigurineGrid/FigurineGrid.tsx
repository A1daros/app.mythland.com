import type { FigurineSummary } from '../../schemas'
import { FigurineCard } from '../FigurineCard'
import styles from './FigurineGrid.module.scss'

type FigurineGridProps = {
  figurines: FigurineSummary[]
  headingLevel?: 'h2' | 'h3'
}

export const FigurineGrid = ({ figurines, headingLevel }: FigurineGridProps) => (
  <ul className={styles.list}>
    {figurines.map((figurine) => (
      <li key={figurine.id} className={styles.item}>
        <FigurineCard figurine={figurine} headingLevel={headingLevel} />
      </li>
    ))}
  </ul>
)
