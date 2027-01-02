import { useEffect, useRef, useState } from 'react'
import { FigurineGrid, useFigurines, type FigurineList } from '@/features/catalog'
import { useFavoritesStore } from '@/features/favorites'
import { pluralize } from '@/shared/lib'
import { Breadcrumbs } from '@/shared/ui/Breadcrumbs'
import { ButtonLink } from '@/shared/ui/Button'
import { EmptyState } from '@/shared/ui/EmptyState'
import { HeartIcon } from '@/shared/ui/icons'
import { Loader } from '@/shared/ui/Loader'
import { LoadError } from '@/shared/ui/LoadError'
import { Notice } from '@/shared/ui/Notice'
import { PageContent } from '@/shared/ui/PageContent'
import { PageTitle } from '@/shared/ui/PageTitle'
import { UndoNotice } from '@/shared/ui/UndoNotice'
import styles from './FavoritesPage.module.scss'
import { formatUnsold } from './utils/formatUnsold'

type Removed = { id: string; index: number; name: string }

// An incomplete page (the API may cap the limit) says nothing about the figurines it leaves out.
const findUnsold = (requestedIds: string[], { items, total }: FigurineList) =>
  total > items.length ? [] : requestedIds.filter((id) => !items.some((item) => item.id === id))

export const FavoritesPage = () => {
  const ids = useFavoritesStore((state) => state.ids)
  const { remove, restore } = useFavoritesStore.getState()
  // Nothing new can be added on this page, so the initial list is requested once:
  // removing a figurine or undoing that needs no other data.
  const [requestedIds] = useState(ids)
  const { data, isPending, isError, refetch } = useFigurines(
    { id: requestedIds, limit: requestedIds.length },
    { enabled: requestedIds.length > 0 },
  )
  const [removed, setRemoved] = useState<Removed | null>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)

  const figurines = ids.flatMap((id) => data?.items.find((item) => item.id === id) ?? [])
  const unsoldCount = data ? findUnsold(requestedIds, data).length : 0
  const isEmpty = ids.length === 0
  // A refetch can show that the removed figurine is not sold anymore: then there is nothing to put back.
  const canUndo = data?.items.some(({ id }) => id === removed?.id)

  useEffect(() => {
    if (!data) return
    const unsold = findUnsold(requestedIds, data)
    if (unsold.length > 0) remove(unsold)

    // The heart on a card changes the store itself, so the page learns about a removal from there.
    return useFavoritesStore.subscribe((state, previous) => {
      const index = previous.ids.findIndex((id) => !state.ids.includes(id))
      const figurine = data.items.find(({ id }) => id === previous.ids[index])
      if (figurine) setRemoved({ id: figurine.id, index, name: figurine.name })
    })
  }, [data, requestedIds, remove])

  const handleUndo = () => {
    if (!removed) return
    restore(removed.id, removed.index)
    setRemoved(null)
    titleRef.current?.focus({ preventScroll: true })
  }

  return (
    <PageContent className={styles.page}>
      <PageTitle title="Улюблене" />
      <Breadcrumbs items={[{ label: 'Головна', to: '/' }, { label: 'Улюблене' }]} />
      <div className={styles.intro}>
        <h1 ref={titleRef} tabIndex={-1} className={styles.title}>
          Улюблене
        </h1>
        {figurines.length > 0 && (
          <p className={styles.lead}>
            <strong className={styles.count}>
              {figurines.length}{' '}
              {pluralize(figurines.length, { one: 'фігурка', few: 'фігурки', many: 'фігурок' })}
            </strong>{' '}
            · Список зберігається лише в цьому браузері.
          </p>
        )}
      </div>

      <UndoNotice
        removed={
          canUndo && removed
            ? { id: removed.id, text: `«${removed.name}» прибрано з улюбленого.` }
            : null
        }
        onUndo={handleUndo}
      />
      <div role="status" className={styles.unsold}>
        {unsoldCount > 0 && <Notice text={formatUnsold(unsoldCount)} />}
      </div>

      {isEmpty && (
        <EmptyState
          icon={HeartIcon}
          title="Тут поки порожньо"
          text="Натисніть на серце біля фігурки, і ми збережемо її в цьому списку."
        >
          <ButtonLink to="/figurines">До каталогу</ButtonLink>
        </EmptyState>
      )}

      {!isEmpty && isPending && <Loader label="Завантажуємо улюблене…" showLabel />}

      {!isEmpty && isError && !data && (
        <LoadError
          title="Не вдалося завантажити улюблене."
          text="Перевірте з’єднання й спробуйте ще раз. Ваш список збережеться."
          onRetry={() => refetch()}
        />
      )}

      {figurines.length > 0 && <FigurineGrid figurines={figurines} headingLevel="h2" />}
    </PageContent>
  )
}
