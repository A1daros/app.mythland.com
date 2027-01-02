import { useRef, useState } from 'react'
import { useCartQuote, useCartStore, type CartItem } from '@/features/cart'
import { Breadcrumbs } from '@/shared/ui/Breadcrumbs'
import { ButtonLink } from '@/shared/ui/Button'
import { EmptyState } from '@/shared/ui/EmptyState'
import { CartIcon } from '@/shared/ui/icons'
import { Loader } from '@/shared/ui/Loader'
import { LoadError } from '@/shared/ui/LoadError'
import { PageContent } from '@/shared/ui/PageContent'
import { PageTitle } from '@/shared/ui/PageTitle'
import { UndoNotice } from '@/shared/ui/UndoNotice'
import styles from './CartPage.module.scss'
import { CartItemRow } from './components/CartItemRow'
import { CartSummary } from './components/CartSummary'

type Removed = { item: CartItem; index: number; name: string }

const itemKey = ({ figurineId, variantId }: Pick<CartItem, 'figurineId' | 'variantId'>) =>
  `${figurineId}/${variantId}`

export const CartPage = () => {
  const items = useCartStore((state) => state.items)
  const { setQuantity, remove, restore } = useCartStore.getState()
  const { data: quote, isPending, isPlaceholderData, isError, refetch } = useCartQuote(items)
  const [removed, setRemoved] = useState<Removed | null>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)

  // The store decides what is in the cart; the quote, which can lag behind it, only describes it.
  const lines = new Map(quote?.lines.map((line) => [itemKey(line), line]))
  const rows = items.flatMap((item, index) => {
    const line = lines.get(itemKey(item))
    return line ? [{ item, index, line }] : []
  })
  const isEmpty = items.length === 0

  const handleUndo = () => {
    if (!removed) return
    restore(removed.item, removed.index)
    setRemoved(null)
    titleRef.current?.focus({ preventScroll: true })
  }

  return (
    <PageContent className={styles.page}>
      <PageTitle title="Кошик" />
      <Breadcrumbs items={[{ label: 'Головна', to: '/' }, { label: 'Кошик' }]} />
      <h1 ref={titleRef} tabIndex={-1} className={styles.title}>
        Кошик
      </h1>

      <UndoNotice
        removed={
          removed && { id: itemKey(removed.item), text: `«${removed.name}» прибрано з кошика.` }
        }
        onUndo={handleUndo}
      />

      {isEmpty && (
        <EmptyState
          icon={CartIcon}
          title="У кошику порожньо"
          text="Оберіть фігурку в каталозі, і вона з’явиться тут."
        >
          <ButtonLink to="/figurines">До каталогу</ButtonLink>
        </EmptyState>
      )}

      {!isEmpty && isPending && <Loader label="Завантажуємо кошик…" showLabel />}

      {!isEmpty && isError && !quote && (
        <LoadError
          title="Не вдалося завантажити кошик."
          text="Перевірте з’єднання й спробуйте ще раз. Товари в кошику збережуться."
          onRetry={() => refetch()}
        />
      )}

      {!isEmpty && quote && (
        <div className={styles.content}>
          <ul aria-label="Товари в кошику" className={styles.list}>
            {rows.map(({ item, index, line }) => (
              <CartItemRow
                key={itemKey(item)}
                line={line}
                quantity={item.quantity}
                isStale={isPlaceholderData}
                onQuantityChange={(quantity) => {
                  setRemoved(null)
                  setQuantity(item.figurineId, item.variantId, quantity)
                }}
                onRemove={() => {
                  setRemoved({ item, index, name: line.name })
                  remove(item.figurineId, item.variantId)
                }}
              />
            ))}
          </ul>
          <CartSummary
            summary={quote.summary}
            isUpdating={isPlaceholderData}
            hasUnavailable={rows.some(({ line }) => line.status === 'unavailable')}
          />
        </div>
      )}
    </PageContent>
  )
}
