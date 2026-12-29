import type { Availability } from './schemas'

export const availabilityNames: Record<Availability, string> = {
  in_stock: 'В наявності',
  made_to_order: 'Під замовлення',
}
