import { http, HttpResponse } from 'msw'
import type { FigurineList } from '@/features/catalog'
import type { ContactResponse } from '@/features/contact'
import { apiUrl } from '@/shared/api'
import { queryFigurines } from './catalog'

export const handlers = [
  http.get(apiUrl('/figurines'), ({ request }) =>
    HttpResponse.json<FigurineList>(queryFigurines(new URL(request.url).searchParams)),
  ),
  http.post(apiUrl('/contact'), () =>
    HttpResponse.json<ContactResponse>({ id: crypto.randomUUID() }, { status: 201 }),
  ),
]
