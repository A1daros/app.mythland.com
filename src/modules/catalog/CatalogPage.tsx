import clsx from 'clsx'
import { useRef, useState } from 'react'
import {
  FigurineGrid,
  useForgetHiddenFigurineLists,
  useInfiniteFigurines,
} from '@/features/catalog'
import { Breadcrumbs } from '@/shared/ui/Breadcrumbs'
import { Button } from '@/shared/ui/Button'
import { Container } from '@/shared/ui/Container'
import { EmptyState } from '@/shared/ui/EmptyState'
import { Loader } from '@/shared/ui/Loader'
import { LoadError } from '@/shared/ui/LoadError'
import { PageTitle } from '@/shared/ui/PageTitle'
import styles from './CatalogPage.module.scss'
import type { FilterGroup } from './catalogParams'
import { ActiveFilters } from './components/ActiveFilters'
import { CatalogToolbar } from './components/CatalogToolbar'
import { FilterPanel } from './components/FilterPanel'
import { FiltersDialog } from './components/FiltersDialog'
import { LoadMore } from './components/LoadMore'
import { useCatalogParams } from './hooks/useCatalogParams'
import { useFocusNewCard } from './hooks/useFocusNewCard'

const PAGE_SIZE = 9

export const CatalogPage = () => {
  const { params, query, filterCount, hasFilters, toggle, setInStock, setSort, reset } =
    useCatalogParams()
  const {
    data,
    isPending,
    isPlaceholderData,
    isError,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useInfiniteFigurines({ ...query, limit: PAGE_SIZE })
  const forgetHiddenLists = useForgetHiddenFigurineLists()
  const { listRef, buttonRef, expectNewCards, cancelNewCards } = useFocusNewCard(
    data?.items.length ?? 0,
  )
  const resultsRef = useRef<HTMLElement>(null)

  // A failed query has no data, so the last facets are kept: the filters must not vanish on an error.
  const [facets, setFacets] = useState(data?.facets)
  if (data && data.facets !== facets) setFacets(data.facets)

  const changeList = (action: () => void) => {
    forgetHiddenLists()
    cancelNewCards()
    action()
  }

  // For buttons that disappear once clicked: without this, keyboard focus would drop to the page start.
  const thenFocusResults = (action: () => void) => {
    changeList(action)
    resultsRef.current?.focus({ preventScroll: true })
  }
  const handleReset = () => thenFocusResults(reset)

  const filterFields = {
    params,
    facets,
    onToggle: (group: FilterGroup, value: string) => changeList(() => toggle(group, value)),
    onInStockChange: (inStock: boolean) => changeList(() => setInStock(inStock)),
  }

  return (
    <>
      <PageTitle title="Каталог фігурок" />
      <div className={styles.intro}>
        <Container className={styles.introContent}>
          <Breadcrumbs items={[{ label: 'Головна', to: '/' }, { label: 'Каталог' }]} />
          <h1 className={styles.title}>Каталог фігурок</h1>
          <p className={styles.lead}>
            Боги й герої трьох пантеонів, надруковані на 3D-принтері. Оберіть міфологію, тип
            персонажа або розмір.
          </p>
        </Container>
      </div>

      <Container className={styles.content}>
        <FilterPanel {...filterFields} hasFilters={hasFilters} onReset={handleReset} />

        <section
          ref={resultsRef}
          tabIndex={-1}
          aria-label="Результати"
          aria-busy={isPlaceholderData}
          className={styles.results}
        >
          <CatalogToolbar
            filtersButton={
              <FiltersDialog
                {...filterFields}
                filterCount={filterCount}
                total={isPlaceholderData ? undefined : data?.total}
                onReset={() => changeList(reset)}
              />
            }
            total={data?.total}
            isUpdating={isPlaceholderData}
            sort={params.sort}
            onSortChange={(sort) => changeList(() => setSort(sort))}
          />

          {hasFilters && facets && (
            <ActiveFilters
              params={params}
              facets={facets}
              onRemove={(group, value) => thenFocusResults(() => toggle(group, value))}
              onInStockRemove={() => thenFocusResults(() => setInStock(false))}
              onReset={handleReset}
            />
          )}

          {isPending && <Loader label="Завантажуємо фігурки…" showLabel />}

          {isError && !data && (
            <LoadError
              title="Не вдалося завантажити фігурки."
              text="Перевірте з’єднання й спробуйте ще раз. Вибрані фільтри збережуться."
              onRetry={() => refetch()}
            />
          )}

          {data && (
            <div ref={listRef} className={clsx(styles.list, isPlaceholderData && styles.stale)}>
              {data.items.length > 0 && <FigurineGrid figurines={data.items} />}
              {data.items.length === 0 && hasFilters && (
                <EmptyState
                  title="За цими фільтрами нічого немає"
                  text="Спробуйте прибрати частину фільтрів або подивіться всі фігурки."
                >
                  <Button variant="secondary" onClick={handleReset}>
                    Скинути фільтри
                  </Button>
                </EmptyState>
              )}
              {data.items.length === 0 && !hasFilters && <p>Фігурок поки немає.</p>}
            </div>
          )}

          {data && hasNextPage && !isPlaceholderData && (
            <LoadMore
              shown={data.items.length}
              total={data.total}
              isLoading={isFetchingNextPage}
              isError={isFetchNextPageError}
              buttonRef={buttonRef}
              onLoadMore={() => {
                expectNewCards()
                void fetchNextPage()
              }}
            />
          )}
        </section>
      </Container>
    </>
  )
}
