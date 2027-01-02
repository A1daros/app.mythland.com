import { useState } from 'react'
import { useParams } from 'react-router'
import { useFigurine, type FigurineDetails } from '@/features/catalog'
import { getCharacterTypeName, getPantheonRegion } from '@/features/lore'
import { ApiError } from '@/shared/api'
import { Breadcrumbs } from '@/shared/ui/Breadcrumbs'
import { ButtonLink } from '@/shared/ui/Button'
import { EmptyState } from '@/shared/ui/EmptyState'
import { Loader } from '@/shared/ui/Loader'
import { LoadError } from '@/shared/ui/LoadError'
import { PageContent } from '@/shared/ui/PageContent'
import { PageTitle } from '@/shared/ui/PageTitle'
import { Gallery } from './components/Gallery'
import { Purchase } from './components/Purchase'
import { RelatedFigurines } from './components/RelatedFigurines'
import { Specs } from './components/Specs'
import { WhoIsThis } from './components/WhoIsThis'
import styles from './FigurinePage.module.scss'

const Figurine = ({ figurine }: { figurine: FigurineDetails }) => {
  const [variantId, setVariantId] = useState(figurine.variants[0].id)
  // A refetch can drop the chosen variant from sale.
  const variant = figurine.variants.find(({ id }) => id === variantId) ?? figurine.variants[0]

  return (
    <>
      <PageTitle title={figurine.name} />
      <PageContent className={styles.page}>
        <Breadcrumbs
          items={[
            { label: 'Головна', to: '/' },
            { label: 'Каталог', to: '/figurines' },
            { label: figurine.name },
          ]}
        />
        <div className={styles.product}>
          <Gallery images={figurine.images} discountPercent={variant.price.discountPercent} />
          <div className={styles.info}>
            <div className={styles.intro}>
              <p className={styles.eyebrow}>
                {getPantheonRegion(figurine.pantheon)} ·{' '}
                {getCharacterTypeName(figurine.characterType)}
              </p>
              <h1 className={styles.title}>{figurine.name}</h1>
              <p className={styles.tagline}>{figurine.tagline}</p>
            </div>
            <Purchase
              figurine={figurine}
              variant={variant}
              onVariantChange={({ id }) => setVariantId(id)}
            />
          </div>
        </div>
      </PageContent>
      <WhoIsThis character={figurine.character} pantheon={figurine.pantheon} />
      <PageContent className={styles.details}>
        <Specs figurine={figurine} variant={variant} />
      </PageContent>
      <RelatedFigurines figurine={figurine} />
    </>
  )
}

export const FigurinePage = () => {
  const { slug = '' } = useParams()
  const { data, isPending, error, refetch } = useFigurine(slug)

  const isNotFound = error instanceof ApiError && error.status === 404

  // key: the next figurine opened from this page starts with its own variant and first photo.
  if (data) return <Figurine key={data.id} figurine={data} />

  return (
    <PageContent>
      <PageTitle
        title={
          error
            ? isNotFound
              ? 'Такої фігурки немає'
              : 'Не вдалося завантажити фігурку'
            : undefined
        }
      />
      {isPending && <Loader label="Завантажуємо фігурку…" showLabel />}
      {isNotFound && (
        <EmptyState
          headingLevel="h1"
          title="Такої фігурки немає"
          text="Можливо, посилання застаріло або фігурку зняли з продажу."
        >
          <ButtonLink to="/figurines">До каталогу</ButtonLink>
        </EmptyState>
      )}
      {error && !isNotFound && (
        <LoadError
          title="Не вдалося завантажити фігурку."
          text="Перевірте з’єднання й спробуйте ще раз."
          onRetry={() => refetch()}
        />
      )}
    </PageContent>
  )
}
