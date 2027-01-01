import { Link } from 'react-router'
import type { FigurineDetails } from '@/features/catalog'
import { ButtonLink } from '@/shared/ui/Button'
import { Container } from '@/shared/ui/Container'
import { PhotoPlaceholder } from '@/shared/ui/PhotoPlaceholder'
import { PantheonSymbol } from '../PantheonSymbol'
import styles from './WhoIsThis.module.scss'

type WhoIsThisProps = Pick<FigurineDetails, 'character' | 'pantheon'>

export const WhoIsThis = ({ character, pantheon }: WhoIsThisProps) => {
  const characterPath = `/lore/${pantheon}/${character.slug}`

  return (
    <section className={styles.section} aria-labelledby="who-title">
      <Container className={styles.inner}>
        <Link to={characterPath} className={styles.photoLink}>
          <PhotoPlaceholder
            alt={`Ілюстрація до історії ${character.nameGenitive}`}
            caption="Ілюстрація міфу"
            className={styles.photo}
          />
        </Link>
        <div className={styles.content}>
          <PantheonSymbol pantheon={pantheon} />
          <p className={styles.eyebrow}>Хто це?</p>
          <h2 id="who-title" className={styles.title}>
            {character.title}
          </h2>
          <p className={styles.text}>{character.summary}</p>
          <ButtonLink to={characterPath} variant="secondary" className={styles.link}>
            Читати історію {character.nameGenitive}
          </ButtonLink>
        </div>
      </Container>
    </section>
  )
}
