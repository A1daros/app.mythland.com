import clsx from 'clsx'
import type { CartSummary as Summary } from '@/features/cart'
import { formatPrice, pluralize } from '@/shared/lib'
import { Button, ButtonLink } from '@/shared/ui/Button'
import { Spinner } from '@/shared/ui/Loader'
import styles from './CartSummary.module.scss'

type CartSummaryProps = {
  summary: Summary
  isUpdating: boolean
  hasUnavailable: boolean
}

export const CartSummary = ({
  summary: { quantity, subtotal, discount, total },
  isUpdating,
  hasUnavailable,
}: CartSummaryProps) => (
  <section aria-labelledby="summary-title" aria-busy={isUpdating} className={styles.summary}>
    <h2 id="summary-title" className={styles.title}>
      Ваше замовлення
    </h2>
    {/* Always rendered: a live region must exist before it changes, and its room keeps the card from jumping. */}
    <p aria-live="polite" className={styles.status}>
      {isUpdating && (
        <>
          <Spinner size="sm" />
          Оновлюємо суму…
        </>
      )}
    </p>
    <dl className={clsx(styles.rows, isUpdating && styles.stale)}>
      <div className={styles.row}>
        <dt>
          {quantity} {pluralize(quantity, { one: 'товар', few: 'товари', many: 'товарів' })}
        </dt>
        <dd>{formatPrice(subtotal)}</dd>
      </div>
      {discount > 0 && (
        <div className={styles.row}>
          <dt>Знижка</dt>
          <dd className={styles.discount}>−{formatPrice(discount)}</dd>
        </div>
      )}
      <div className={styles.row}>
        <dt>Доставка</dt>
        <dd>За тарифами Нової Пошти</dd>
      </div>
    </dl>
    <div className={styles.checkoutBar}>
      <p className={clsx(styles.total, isUpdating && styles.stale)}>
        <span className={styles.totalLabel}>Разом</span>{' '}
        <span className={styles.totalAmount}>{formatPrice(total)}</span>
      </p>
      {hasUnavailable ? (
        <Button size="lg" disabled aria-describedby="checkout-note" className={styles.checkout}>
          Оформити замовлення
        </Button>
      ) : (
        <ButtonLink to="/checkout" size="lg" className={styles.checkout}>
          Оформити замовлення
        </ButtonLink>
      )}
    </div>
    {hasUnavailable && (
      <p id="checkout-note" className={styles.note}>
        Приберіть недоступні фігурки, щоб оформити замовлення.
      </p>
    )}
    <ButtonLink to="/figurines" variant="text" className={styles.continue}>
      Продовжити покупки
    </ButtonLink>
  </section>
)
