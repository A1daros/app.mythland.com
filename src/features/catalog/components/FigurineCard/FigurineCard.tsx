import clsx from 'clsx'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useCartStore, useIsInCart } from '@/features/cart'
import { FavoriteButton } from '@/features/favorites'
import { getCharacterTypeName, getPantheonRegion } from '@/features/lore'
import { formatPrice, ignoreDoubleClick } from '@/shared/lib'
import { Button, ButtonLink } from '@/shared/ui/Button'
import { CartIcon } from '@/shared/ui/icons'
import { PhotoPlaceholder } from '@/shared/ui/PhotoPlaceholder'
import type { FigurineSummary, HeightRange } from '../../schemas'
import { availabilityNames } from '../../availability'
import styles from './FigurineCard.module.scss'

const formatHeight = ({ from, to }: HeightRange) =>
  from === to ? `${from} см` : `${from}–${to} см`

type FigurineCardProps = {
  figurine: FigurineSummary
  headingLevel?: 'h2' | 'h3'
}

export const FigurineCard = ({ figurine, headingLevel: Heading = 'h3' }: FigurineCardProps) => {
  const addToCart = useCartStore((state) => state.add)
  const isInCart = useIsInCart(figurine.id)
  const cartLinkRef = useRef<HTMLAnchorElement>(null)
  const [justAdded, setJustAdded] = useState(false)
  const { amount, oldAmount, discountPercent } = figurine.priceFrom

  // The add button is replaced by the cart link, so focus moves there instead of being lost.
  useEffect(() => {
    if (justAdded) cartLinkRef.current?.focus({ preventScroll: true })
  }, [justAdded])

  return (
    <article className={styles.card}>
      <div className={styles.media}>
        <PhotoPlaceholder alt={figurine.image.alt} className={styles.photo} />
        {discountPercent !== null && (
          <p className={styles.discount}>
            <span className={styles.visuallyHidden}>Знижка </span>−{discountPercent}%
          </p>
        )}
      </div>
      <Heading className={styles.title}>
        <Link to={`/figurines/${figurine.slug}`} className={styles.link}>
          {figurine.name}
        </Link>
      </Heading>
      <p className={styles.price}>
        <span className={styles.amount}>від {formatPrice(amount)}</span>
        {oldAmount !== null && (
          <del className={styles.oldAmount} aria-label={`Стара ціна ${formatPrice(oldAmount)}`}>
            {formatPrice(oldAmount)}
          </del>
        )}
      </p>
      <dl className={styles.details}>
        <div className={styles.detail}>
          <dt>Пантеон</dt>
          <dd>{getPantheonRegion(figurine.pantheon)}</dd>
        </div>
        <div className={styles.detail}>
          <dt>Тип</dt>
          <dd>{getCharacterTypeName(figurine.characterType)}</dd>
        </div>
        <div className={styles.detail}>
          <dt>Висота</dt>
          <dd>{formatHeight(figurine.heightCm)}</dd>
        </div>
      </dl>
      <p
        className={clsx(
          styles.availability,
          figurine.availability === 'in_stock' && styles.inStock,
        )}
      >
        {availabilityNames[figurine.availability]}
      </p>
      <div className={styles.actions}>
        {isInCart ? (
          <ButtonLink
            ref={cartLinkRef}
            to="/cart"
            onClick={ignoreDoubleClick}
            className={styles.cartButton}
            aria-label={`«${figurine.name}» у кошику, перейти до кошика`}
          >
            <CartIcon size={18} />У кошику
          </ButtonLink>
        ) : (
          <Button
            variant="secondary"
            className={styles.cartButton}
            aria-label={`Додати «${figurine.name}» у кошик`}
            onClick={() => {
              addToCart(figurine.id, figurine.defaultVariantId)
              setJustAdded(true)
            }}
          >
            <CartIcon size={18} />У кошик
          </Button>
        )}
        <FavoriteButton figurineId={figurine.id} name={figurine.name} className={styles.favorite} />
      </div>
    </article>
  )
}
