import { Link } from 'react-router'
import { FigurineGrid, useFigurines } from '@/features/catalog'
import { Button } from '@/shared/ui/Button'
import { Container } from '@/shared/ui/Container'
import { Loader } from '@/shared/ui/Loader'
import styles from './PopularFigurines.module.scss'

const POPULAR_COUNT = 4

export const PopularFigurines = () => {
  const { data, isPending, isError, refetch } = useFigurines({ limit: POPULAR_COUNT })
  const figurines = data?.items ?? []

  return (
    <section className={styles.section} aria-labelledby="popular-title">
      <Container className={styles.inner}>
        <div className={styles.header}>
          <h2 id="popular-title" className={styles.title}>
            Популярні фігурки
          </h2>
          <Link to="/figurines" className={styles.allLink}>
            Усі фігурки
          </Link>
        </div>

        {isPending && <Loader label="Завантажуємо фігурки…" />}

        {isError && (
          <div role="alert" className={styles.error}>
            <p>Не вдалося завантажити фігурки.</p>
            <Button variant="secondary" onClick={() => refetch()}>
              Спробувати ще раз
            </Button>
          </div>
        )}

        {figurines.length > 0 && <FigurineGrid figurines={figurines} />}
      </Container>
    </section>
  )
}
