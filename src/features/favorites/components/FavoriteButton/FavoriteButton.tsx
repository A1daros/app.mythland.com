import clsx from 'clsx'
import { HeartFilledIcon, HeartIcon } from '@/shared/ui/icons'
import { useFavoritesStore, useIsFavorite } from '../../store'
import styles from './FavoriteButton.module.scss'

type FavoriteButtonProps = {
  figurineId: string
  name: string
  className?: string
}

export const FavoriteButton = ({ figurineId, name, className }: FavoriteButtonProps) => {
  const isFavorite = useIsFavorite(figurineId)
  const toggle = useFavoritesStore((state) => state.toggle)

  return (
    <button
      type="button"
      className={clsx(styles.favorite, className)}
      aria-pressed={isFavorite}
      aria-label={isFavorite ? `Прибрати «${name}» з улюбленого` : `Додати «${name}» в улюблене`}
      onClick={() => toggle(figurineId)}
    >
      {isFavorite ? <HeartFilledIcon /> : <HeartIcon />}
    </button>
  )
}
