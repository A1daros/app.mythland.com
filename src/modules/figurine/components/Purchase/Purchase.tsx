import { useEffect, useRef, useState } from 'react'
import {
  availabilityNames,
  type FigurineDetails,
  type FigurineVariant,
  type Price,
} from '@/features/catalog'
import { useCartStore, useIsVariantInCart } from '@/features/cart'
import { FavoriteButton } from '@/features/favorites'
import { formatPrice, ignoreDoubleClick } from '@/shared/lib'
import { Button, ButtonLink } from '@/shared/ui/Button'
import { CartIcon, CheckIcon, CubeIcon, TruckIcon } from '@/shared/ui/icons'
import { getOptionLabel, isValueAvailable, pickVariant } from '../../utils/variants'
import { OptionPicker } from '../OptionPicker'
import styles from './Purchase.module.scss'

const OldPrice = ({ oldAmount }: Pick<Price, 'oldAmount'>) =>
  oldAmount !== null && (
    <del className={styles.oldAmount} aria-label={`Стара ціна ${formatPrice(oldAmount)}`}>
      {formatPrice(oldAmount)}
    </del>
  )

type PurchaseProps = {
  figurine: FigurineDetails
  variant: FigurineVariant
  onVariantChange: (variant: FigurineVariant) => void
}

export const Purchase = ({ figurine, variant, onVariantChange }: PurchaseProps) => {
  const { id, name, options, variants } = figurine
  const { price, availability } = variant
  const addToCart = useCartStore((state) => state.add)
  const isInCart = useIsVariantInCart(id, variant.id)
  const cartLinkRef = useRef<HTMLAnchorElement>(null)
  const [justAdded, setJustAdded] = useState(false)

  // The add button is replaced by the cart link, so focus moves there instead of being lost.
  useEffect(() => {
    if (justAdded) cartLinkRef.current?.focus({ preventScroll: true })
  }, [justAdded])

  const handleSelect = (index: number, value: string) => {
    const next = pickVariant(variants, options, index, value, variant)
    if (!next) return
    setJustAdded(false)
    onVariantChange(next)
  }

  return (
    <div className={styles.purchase}>
      <div className={styles.offer} aria-live="polite">
        <p className={styles.price}>
          <span className={styles.amount}>{formatPrice(price.amount)}</span>
          <OldPrice oldAmount={price.oldAmount} />
        </p>
        <p className={styles.availability} data-in-stock={availability === 'in_stock'}>
          {availabilityNames[availability]}
        </p>
      </div>

      {options.map((option, index) => (
        <OptionPicker
          key={option.name}
          option={option}
          selected={variant.options[option.name]}
          isAvailable={(value) => isValueAvailable(variants, options, index, value, variant)}
          conflict={options
            .slice(0, index)
            .map((previous) => getOptionLabel(previous, variant))
            .join(', ')}
          onSelect={(value) => handleSelect(index, value)}
        />
      ))}

      <div className={styles.actions}>
        <div className={styles.buyBar}>
          <p className={styles.barPrice} aria-hidden="true">
            <span className={styles.barAmount}>{formatPrice(price.amount)}</span>
            {price.oldAmount !== null && (
              <del className={styles.barOldAmount}>{formatPrice(price.oldAmount)}</del>
            )}
          </p>
          {isInCart ? (
            <ButtonLink
              ref={cartLinkRef}
              to="/cart"
              onClick={ignoreDoubleClick}
              variant="secondary"
              size="lg"
              className={styles.buy}
            >
              <CheckIcon />У кошику · Перейти
            </ButtonLink>
          ) : (
            <Button
              size="lg"
              className={styles.buy}
              onClick={() => {
                addToCart(id, variant.id)
                setJustAdded(true)
              }}
            >
              <CartIcon />
              Додати в кошик
            </Button>
          )}
        </div>
        <FavoriteButton figurineId={id} name={name} className={styles.favorite} />
      </div>

      <ul className={styles.terms}>
        <li className={styles.term}>
          <CubeIcon className={styles.termIcon} />
          {availability === 'in_stock' ? 'Готова до відправлення' : 'Друкуємо під замовлення'}
        </li>
        <li className={styles.term}>
          <TruckIcon className={styles.termIcon} />
          Доставка Новою Поштою у відділення або поштомат
        </li>
      </ul>
    </div>
  )
}
