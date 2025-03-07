import { z } from 'zod'

import { right } from 'utils/either'
import { Api } from 'services/api/api'

export const rejectOrderSchema = z.object({
  order_id: z.string(),
  reason: z.string(),
  cancellationCode: z.string()
})

export type rejectOrderSchema = z.infer<typeof rejectOrderSchema>

type RequestType = Api<rejectOrderSchema, void>['request']

export class rejectOrder extends Api<rejectOrderSchema, void> {
  protected schema = rejectOrderSchema

  protected request: RequestType = async (parsed) => {
    await this.api.post(`/orders/${parsed.order_id}/reject`, parsed)

    return right(undefined)
  }
}
