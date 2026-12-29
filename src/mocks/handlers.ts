import { http, HttpResponse } from 'msw'
import type { FigurineDetails, FigurineList } from '@/features/catalog'
import type { ContactResponse } from '@/features/contact'
import { apiUrl } from '@/shared/api'
import { queryFigurines } from './catalog'
import { findFigurineDetails } from './figurineDetails'

export const handlers = [
  http.get(apiUrl('/figurines'), ({ request }) =>
    HttpResponse.json<FigurineList>(queryFigurines(new URL(request.url).searchParams)),
  ),
  http.get<{ slug: string }>(apiUrl('/figurines/:slug'), ({ params }) => {
    const figurine = findFigurineDetails(params.slug)
    return figurine
      ? HttpResponse.json<FigurineDetails>(figurine)
      : new HttpResponse(null, { status: 404 })
  }),
  http.post(apiUrl('/contact'), () =>
    HttpResponse.json<ContactResponse>({ id: crypto.randomUUID() }, { status: 201 }),
  ),
]
