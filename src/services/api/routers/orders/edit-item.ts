import { z } from 'zod'

import { right } from 'utils/either'
import { Api } from 'services/api/api'

export const editItemSchema = z.object({
  order_id: z.string(),
  line_id: z.string(),
  quantity: z.coerce.number()
})

export type EditItemSchema = z.infer<typeof editItemSchema>

type RequestType = Api<EditItemSchema, void>['request']

export class EditItem extends Api<EditItemSchema, void> {
  protected schema = editItemSchema

  protected request: RequestType = async ({ line_id, order_id, ...parsed }) => {
    await this.api.post(`/orders/${order_id}/order-lines/${line_id}`, parsed)

    return right(undefined)
  }
}
