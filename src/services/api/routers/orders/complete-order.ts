import { z } from 'zod'

import { right } from 'utils/either'
import { Api } from 'services/api/api'

export const completeOrderSchema = z.object({
  order_id: z.string()
})

export type CompleteOrderSchema = z.infer<typeof completeOrderSchema>

type RequestType = Api<CompleteOrderSchema, void>['request']

export class CompleteOrder extends Api<CompleteOrderSchema, void> {
  protected schema = completeOrderSchema

  protected request: RequestType = async (parsed) => {
    await this.api.post(`/orders/${parsed.order_id}/complete`, parsed)

    return right(undefined)
  }
}
