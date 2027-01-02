import type { Ref } from 'react'
import { Link, NavLink } from 'react-router'
import { useCartCount } from '@/features/cart'
import { useFavoritesCount } from '@/features/favorites'
import { Container } from '@/shared/ui/Container'
import { CartIcon, HeartIcon } from '@/shared/ui/icons'
import { navItems } from '../../navItems'
import { Logo } from '../Logo'
import { MobileMenu } from '../MobileMenu'
import styles from './Header.module.scss'

export const Header = ({ ref }: { ref?: Ref<HTMLElement> }) => {
  const favoritesCount = useFavoritesCount()
  const cartCount = useCartCount()

  return (
    <header ref={ref} className={styles.header} data-surface="dark">
      <Container className={styles.inner}>
        <Logo />
        <nav aria-label="Головне меню" className={styles.nav}>
          <ul className={styles.navList}>
            {navItems.map((item) => (
              <li key={item.to} className={styles.navItem}>
                <NavLink to={item.to} className={styles.navLink}>
                  {item.label}
                </NavLink>
              </li>
            ))}
            <li className={styles.navItem}>
              <Link to="/#contact" className={styles.navLink}>
                Контакти
              </Link>
            </li>
            <li className={styles.actions}>
              <Link
                to="/favorites"
                className={styles.iconLink}
                aria-label={`Улюблене, ${favoritesCount} шт.`}
              >
                <HeartIcon />
                {favoritesCount > 0 && (
                  <span className={styles.badge} aria-hidden="true">
                    {favoritesCount}
                  </span>
                )}
              </Link>
              <Link to="/cart" className={styles.iconLink} aria-label={`Кошик, ${cartCount} шт.`}>
                <CartIcon />
                {cartCount > 0 && (
                  <span className={styles.badge} aria-hidden="true">
                    {cartCount}
                  </span>
                )}
              </Link>
            </li>
          </ul>
        </nav>
        <MobileMenu />
      </Container>
    </header>
  )
}
