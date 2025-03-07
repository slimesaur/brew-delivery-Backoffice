import { z } from 'zod'

import { right } from 'utils/either'
import { Api } from 'services/api/api'

export const requestOrderCancellationSchema = z.object({
  order_id: z.string(),
  reason: z.string(),
  cancellationCode: z.string()
})

export type RequestOrderCancellationSchema = z.infer<
  typeof requestOrderCancellationSchema
>

type RequestType = Api<RequestOrderCancellationSchema, void>['request']

export class RequestOrderCancellation extends Api<
  RequestOrderCancellationSchema,
  void
> {
  protected schema = requestOrderCancellationSchema

  protected request: RequestType = async (parsed) => {
    await this.api.post(`/orders/${parsed.order_id}/cancel`, parsed)

    return right(undefined)
  }
}
