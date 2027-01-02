import { Outlet, ScrollRestoration, useNavigation } from 'react-router'
import { Loader } from '@/shared/ui/Loader'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import styles from './RootLayout.module.scss'

export const RootLayout = () => {
  const navigation = useNavigation()
  const isNavigating = navigation.state === 'loading'

  return (
    <div className={styles.layout}>
      <Header />
      <main className={styles.main} aria-busy={isNavigating}>
        {isNavigating ? <Loader /> : <Outlet />}
      </main>
      <Footer />
      <ScrollRestoration />
    </div>
  )
}
