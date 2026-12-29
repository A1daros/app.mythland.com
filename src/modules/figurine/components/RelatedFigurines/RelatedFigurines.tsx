import { Link } from 'react-router'
import { FigurineGrid, useFigurines, type FigurineDetails } from '@/features/catalog'
import { getPantheonGenitive } from '@/features/lore'
import { Container } from '@/shared/ui/Container'
import styles from './RelatedFigurines.module.scss'

const RELATED_COUNT = 4

type RelatedFigurinesProps = {
  figurine: Pick<FigurineDetails, 'id' | 'pantheon'>
}

// An extra, not the reason for the visit: while it loads or if it fails, the block is just absent.
export const RelatedFigurines = ({ figurine: { id, pantheon } }: RelatedFigurinesProps) => {
  // One more than shown, because the list can include this figurine itself.
  const { data } = useFigurines({ pantheon: [pantheon], limit: RELATED_COUNT + 1 })
  const related = data?.items.filter((item) => item.id !== id).slice(0, RELATED_COUNT) ?? []
  if (related.length === 0) return null

  const genitive = getPantheonGenitive(pantheon)

  return (
    <section className={styles.section} aria-labelledby="related-title">
      <Container className={styles.inner}>
        <div className={styles.header}>
          <h2 id="related-title" className={styles.title}>
            {genitive ? `Ще з ${genitive} пантеону` : 'Інші фігурки пантеону'}
          </h2>
          <Link
            to={{ pathname: '/figurines', search: `?${new URLSearchParams({ pantheon })}` }}
            className={styles.allLink}
          >
            Усі фігурки пантеону
          </Link>
        </div>
        <FigurineGrid figurines={related} />
      </Container>
    </section>
  )
}
