import { isRouteErrorResponse, Link, useRouteError } from 'react-router'
import { PageContent } from '@/shared/ui/PageContent'
import { PageTitle } from '@/shared/ui/PageTitle'
import styles from './RouteError.module.scss'

export const RouteError = () => {
  const error = useRouteError()

  if (import.meta.env.DEV) {
    console.error(error)
  }

  const details = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : 'Спробуйте оновити сторінку або поверніться пізніше.'

  return (
    <PageContent>
      <PageTitle title="Щось пішло не так" />
      <section className={styles.routeError} role="alert">
        <h1>Щось пішло не так</h1>
        <p>{details}</p>
        <Link to="/">На головну</Link>
      </section>
    </PageContent>
  )
}
