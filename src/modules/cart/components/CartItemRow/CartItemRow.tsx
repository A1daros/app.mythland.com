import clsx from 'clsx'
import { Link } from 'react-router'
import { MAX_ITEM_QUANTITY, type CartLine } from '@/features/cart'
import { availabilityNames } from '@/features/catalog'
import { formatPrice } from '@/shared/lib'
import { Button, ButtonLink } from '@/shared/ui/Button'
import { CloseIcon } from '@/shared/ui/icons'
import { PhotoPlaceholder } from '@/shared/ui/PhotoPlaceholder'
import { QuantityStepper } from '../QuantityStepper'
import styles from './CartItemRow.module.scss'

type CartItemRowProps = {
  line: CartLine
  quantity: number
  /** The total still belongs to the previous quantity. */
  isStale: boolean
  onQuantityChange: (quantity: number) => void
  onRemove: () => void
}

export const CartItemRow = ({
  line,
  quantity,
  isStale,
  onQuantityChange,
  onRemove,
}: CartItemRowProps) => {
  const { name, slug, image } = line
  const options = line.options.join(' · ')
  // Variants of one figurine share its name, so control labels include the options.
  const fullName = options ? `${name}, ${options}` : name
  const figurinePath = slug === null ? null : `/figurines/${slug}`
  const photo = <PhotoPlaceholder alt={image.alt} />

  const info = (
    <div className={styles.info}>
      <h2 className={styles.name}>
        {figurinePath ? (
          <Link to={figurinePath} className={styles.nameLink}>
            {name}
          </Link>
        ) : (
          name
        )}
      </h2>
      {options && <p className={styles.options}>{options}</p>}
      {line.status === 'available' ? (
        <p className={styles.availability} data-in-stock={line.availability === 'in_stock'}>
          {availabilityNames[line.availability]}
        </p>
      ) : (
        <p className={styles.unavailableNote}>
          {figurinePath ? 'Цей варіант більше не продається' : 'Ця фігурка більше не продається'}
        </p>
      )}
    </div>
  )

  return (
    <li className={clsx(styles.row, line.status === 'unavailable' && styles.unavailable)}>
      {figurinePath ? (
        <Link to={figurinePath} className={styles.photo}>
          {photo}
        </Link>
      ) : (
        <div className={styles.photo}>{photo}</div>
      )}

      {line.status === 'available' ? (
        <div className={styles.body}>
          {info}
          <Button
            variant="text"
            className={styles.remove}
            aria-label={`Прибрати з кошика: ${fullName}`}
            onClick={onRemove}
          >
            <CloseIcon size={18} className={styles.removeIcon} />
            <span className={styles.removeText}>Прибрати</span>
          </Button>
          <QuantityStepper
            label={`Кількість: ${fullName}`}
            value={quantity}
            max={MAX_ITEM_QUANTITY}
            onChange={onQuantityChange}
            className={styles.quantity}
          />
          <p className={clsx(styles.price, isStale && styles.stale)}>
            <span className={styles.amount}>{formatPrice(line.total.amount)}</span>
            {line.total.oldAmount !== null && (
              <del
                className={styles.secondary}
                aria-label={`Стара ціна ${formatPrice(line.total.oldAmount)}`}
              >
                {formatPrice(line.total.oldAmount)}
              </del>
            )}
            {quantity > 1 && (
              <span className={styles.secondary}>{formatPrice(line.unitPrice)} за шт.</span>
            )}
          </p>
        </div>
      ) : (
        <div>
          {info}
          <div className={styles.actions}>
            {figurinePath && (
              <ButtonLink to={figurinePath} variant="text">
                Вибрати інший
              </ButtonLink>
            )}
            <Button variant="text" aria-label={`Прибрати з кошика: ${fullName}`} onClick={onRemove}>
              Прибрати
            </Button>
          </div>
        </div>
      )}
    </li>
  )
}
