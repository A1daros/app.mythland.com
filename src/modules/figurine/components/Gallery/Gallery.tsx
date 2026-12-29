import { useRef, useState } from 'react'
import type { FigurineDetails } from '@/features/catalog'
import { PhotoPlaceholder } from '@/shared/ui/PhotoPlaceholder'
import styles from './Gallery.module.scss'

type GalleryProps = {
  images: FigurineDetails['images']
  discountPercent: number | null
}

export const Gallery = ({ images, discountPercent }: GalleryProps) => {
  const listRef = useRef<HTMLUListElement>(null)
  const [current, setCurrent] = useState(0)

  const show = (index: number) => {
    setCurrent(index)
    listRef.current?.children[index]?.scrollIntoView({ block: 'nearest', inline: 'start' })
  }

  return (
    <div className={styles.gallery}>
      <div className={styles.stage}>
        {/* Focusable, because on phones scrolling is the only way to see the other photos. */}
        <ul
          ref={listRef}
          className={styles.photos}
          tabIndex={0}
          aria-label="Фото фігурки"
          onScroll={({ currentTarget: { scrollLeft, clientWidth } }) => {
            if (clientWidth > 0) setCurrent(Math.round(scrollLeft / clientWidth))
          }}
        >
          {images.map(({ alt }) => (
            <li key={alt} className={styles.photo}>
              <PhotoPlaceholder alt={alt} />
            </li>
          ))}
        </ul>
        {discountPercent !== null && (
          <p className={styles.discount}>
            <span className={styles.visuallyHidden}>Знижка </span>−{discountPercent}%
          </p>
        )}
        {images.length > 1 && (
          <p className={styles.counter} aria-hidden="true">
            {current + 1} / {images.length}
          </p>
        )}
      </div>
      {images.length > 1 && (
        <div role="group" aria-label="Вибір фото" className={styles.thumbs}>
          {images.map(({ alt }, index) => (
            <button
              key={alt}
              type="button"
              className={styles.thumb}
              aria-pressed={index === current}
              aria-label={`Показати фото: ${alt}`}
              onClick={() => show(index)}
            >
              <PhotoPlaceholder alt="" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
