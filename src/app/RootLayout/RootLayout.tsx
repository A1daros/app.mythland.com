import { useRef } from 'react'
import { Outlet, ScrollRestoration, useNavigation } from 'react-router'
import { Loader } from '@/shared/ui/Loader'
import { BackToTop } from './components/BackToTop'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import styles from './RootLayout.module.scss'

export const RootLayout = () => {
  const navigation = useNavigation()
  const isNavigating = navigation.state === 'loading'

  const headerRef = useRef<HTMLElement>(null)

  return (
    <div className={styles.layout}>
      <Header ref={headerRef} />
      <main className={styles.main} aria-busy={isNavigating}>
        {isNavigating ? <Loader /> : <Outlet />}
      </main>
      <Footer />
      <BackToTop
        onFocusStart={() => headerRef.current?.querySelector('a')?.focus({ preventScroll: true })}
      />
      <ScrollRestoration />
    </div>
  )
}
