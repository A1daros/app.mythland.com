import * as Dialog from '@radix-ui/react-dialog'
import { Button } from '@/shared/ui/Button'
import { CloseIcon, SlidersIcon } from '@/shared/ui/icons'
import { formatFigurines, formatTotal } from '../../utils/formatTotal'
import { FilterFields, type FilterFieldsProps } from '../FilterFields'
import styles from './FiltersDialog.module.scss'

type FiltersDialogProps = FilterFieldsProps & {
  filterCount: number
  total?: number
  onReset: () => void
}

// Filters apply at once, so the bottom button only closes the dialog and shows how many figurines wait.
// total is undefined while the count is unknown (loading or an error).
export const FiltersDialog = ({ filterCount, total, onReset, ...fields }: FiltersDialogProps) => (
  <Dialog.Root>
    <Dialog.Trigger asChild>
      <Button variant="secondary" className={styles.trigger}>
        <SlidersIcon size={18} />
        {filterCount > 0 ? `Фільтри · ${filterCount}` : 'Фільтри'}
      </Button>
    </Dialog.Trigger>
    <Dialog.Portal>
      {/* Hidden behind the full-screen content, but it is what locks the page scroll. */}
      <Dialog.Overlay className={styles.overlay} />
      <Dialog.Content className={styles.dialog} aria-describedby={undefined}>
        <div className={styles.header}>
          <Dialog.Title className={styles.title}>Фільтри</Dialog.Title>
          <Dialog.Close asChild>
            <Button variant="text" className={styles.close} aria-label="Закрити фільтри">
              <CloseIcon size={22} />
            </Button>
          </Dialog.Close>
        </div>

        <div className={styles.body}>
          <FilterFields {...fields} />
        </div>

        <div className={styles.footer}>
          {filterCount > 0 && (
            <Button variant="text" onClick={onReset}>
              Скинути
            </Button>
          )}
          <Dialog.Close asChild>
            <Button className={styles.apply}>
              {total ? `Показати ${formatFigurines(total)}` : 'Показати результати'}
            </Button>
          </Dialog.Close>
        </div>
        <p aria-live="polite" className={styles.status}>
          {total !== undefined && formatTotal(total)}
        </p>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
)
