import { useRef, useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { Link, NavLink, useLocation } from 'react-router'
import { useCartCount } from '@/features/cart'
import { useFavoritesCount } from '@/features/favorites'
import { Container } from '@/shared/ui/Container'
import { CartIcon, CloseIcon, HeartIcon, MenuIcon } from '@/shared/ui/icons'
import { navItems } from '../../navItems'
import { Logo } from '../Logo'
import { SocialLinks } from '../SocialLinks'
import styles from './MobileMenu.module.scss'

export const MobileMenu = () => {
  // Bound to one history entry, so the browser's back button closes the menu too.
  const { key: locationKey } = useLocation()
  const [openedAt, setOpenedAt] = useState<string | null>(null)
  if (openedAt !== null && openedAt !== locationKey) setOpenedAt(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const favoritesCount = useFavoritesCount()
  const cartCount = useCartCount()
  const close = () => setOpenedAt(null)

  const savedItems = [
    { to: '/favorites', label: 'Улюблене', count: favoritesCount, Icon: HeartIcon },
    { to: '/cart', label: 'Кошик', count: cartCount, Icon: CartIcon },
  ]

  return (
    <Dialog.Root
      open={openedAt === locationKey}
      onOpenChange={(isOpen) => setOpenedAt(isOpen ? locationKey : null)}
    >
      <Dialog.Trigger ref={triggerRef} className={styles.trigger} aria-label="Відкрити меню">
        <MenuIcon />
      </Dialog.Trigger>
      <Dialog.Portal>
        {/* Hidden behind the full-screen content, but it is what locks the page scroll. */}
        <Dialog.Overlay className={styles.overlay} />
        <Dialog.Content
          className={styles.menu}
          data-surface="dark"
          aria-describedby={undefined}
          onCloseAutoFocus={(event) => {
            // The default focus scrolls back to the header, away from the "/#contact" section.
            event.preventDefault()
            triggerRef.current?.focus({ preventScroll: true })
          }}
        >
          <Dialog.Title className={styles.title}>Меню</Dialog.Title>
          <div className={styles.header}>
            <Container className={styles.headerInner}>
              <Logo onClick={close} />
              <Dialog.Close className={styles.close} aria-label="Закрити меню">
                <CloseIcon />
              </Dialog.Close>
            </Container>
          </div>

          <Container className={styles.body}>
            <nav aria-label="Головне меню" className={styles.nav}>
              <ul className={styles.list}>
                {navItems.map(({ to, label }) => (
                  <li key={to}>
                    <NavLink to={to} className={styles.link} onClick={close}>
                      <span className={styles.linkText}>{label}</span>
                    </NavLink>
                  </li>
                ))}
                <li>
                  <Link to="/#contact" className={styles.link} onClick={close}>
                    <span className={styles.linkText}>Контакти</span>
                  </Link>
                </li>
              </ul>
              <ul className={styles.list}>
                {savedItems.map(({ to, label, count, Icon }) => (
                  <li key={to}>
                    <NavLink to={to} className={styles.savedLink} onClick={close}>
                      <Icon />
                      {label} {count > 0 && <span className={styles.count}>{count}</span>}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
            <SocialLinks />
          </Container>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
