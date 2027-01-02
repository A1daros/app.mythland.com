import { useParams } from 'react-router'
import { PageContent } from '@/shared/ui/PageContent'
import { PageTitle } from '@/shared/ui/PageTitle'

export const PantheonPage = () => {
  const { pantheon } = useParams()

  return (
    <PageContent>
      <PageTitle title={`Пантеон: ${pantheon}`} />
      <h1>{`Пантеон: ${pantheon}`}</h1>
    </PageContent>
  )
}
