import { z } from 'zod'

import { right } from 'utils/either'

import { Api } from 'services/api/api'

export const acceptOrderSchema = z.object({
  order_id: z.string()
})

type AcceptOrderResponse = void

export type AcceptOrderSchema = z.infer<typeof acceptOrderSchema>

type RequestType = Api<AcceptOrderSchema, AcceptOrderResponse>['request']

export class AcceptOrder extends Api<AcceptOrderSchema, AcceptOrderResponse> {
  protected schema = acceptOrderSchema

  protected request: RequestType = async (parsed) => {
    const { data } = await this.api.post<AcceptOrderResponse>(
      `/orders/${parsed.order_id}/accept`,
      parsed
    )

    return right(data)
  }
}
