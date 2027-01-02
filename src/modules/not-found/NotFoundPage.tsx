import { Link } from 'react-router'
import { PageContent } from '@/shared/ui/PageContent'
import { PageTitle } from '@/shared/ui/PageTitle'

export const NotFoundPage = () => (
  <PageContent>
    <PageTitle title="Сторінку не знайдено" />
    <h1>Сторінку не знайдено</h1>
    <p>Такої сторінки немає. Можливо, посилання застаріло.</p>
    <Link to="/">На головну</Link>
  </PageContent>
)
