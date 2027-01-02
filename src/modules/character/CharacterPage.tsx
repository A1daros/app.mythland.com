import { useParams } from 'react-router'
import { PageContent } from '@/shared/ui/PageContent'
import { PageTitle } from '@/shared/ui/PageTitle'

export const CharacterPage = () => {
  const { pantheon, slug } = useParams()

  return (
    <PageContent>
      <PageTitle title={`Персонаж: ${slug}`} />
      <h1>{`Персонаж: ${slug}`}</h1>
      <p>Пантеон: {pantheon}</p>
    </PageContent>
  )
}
