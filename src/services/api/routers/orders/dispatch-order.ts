import { z } from 'zod'

import { right } from 'utils/either'
import { Api } from 'services/api/api'

export const dispatchOrderSchema = z.object({
  order_id: z.string()
})

export type DispatchOrderSchema = z.infer<typeof dispatchOrderSchema>

type RequestType = Api<DispatchOrderSchema, void>['request']

export class DispatchOrder extends Api<DispatchOrderSchema, void> {
  protected schema = dispatchOrderSchema

  protected request: RequestType = async (parsed) => {
    await this.api.post(`/orders/${parsed.order_id}/dispatch`, parsed)

    return right(undefined)
  }
}
