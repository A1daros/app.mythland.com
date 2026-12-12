import { FigurineGrid, useFigurines } from '@/features/catalog'
import { Button } from '@/shared/ui/Button'
import { Loader } from '@/shared/ui/Loader'
import { PageContent } from '@/shared/ui/PageContent'
import styles from './CatalogPage.module.scss'
import { useCatalogParams } from './hooks/useCatalogParams'

export const CatalogPage = () => {
  const { query } = useCatalogParams()
  const { data, isPending, isError, refetch } = useFigurines(query)

  return (
    <PageContent className={styles.page}>
      <h1 className={styles.title}>Каталог фігурок</h1>

      {isPending && <Loader label="Завантажуємо фігурки…" />}

      {isError && (
        <div role="alert" className={styles.error}>
          <p>Не вдалося завантажити фігурки.</p>
          <Button variant="secondary" onClick={() => refetch()}>
            Спробувати ще раз
          </Button>
        </div>
      )}

      {data && data.items.length === 0 && <p>Фігурок поки немає.</p>}

      {data && data.items.length > 0 && <FigurineGrid figurines={data.items} />}
    </PageContent>
  )
}
