import { z } from 'zod'

import { right } from 'utils/either'
import { Api } from 'services/api/api'

export const rejectDisputeSchema = z.object({
  order_id: z.string(),
  dispute_id: z.string(),
  reason: z.string()
})

export type RejectDisputeSchema = z.infer<typeof rejectDisputeSchema>

type RequestType = Api<RejectDisputeSchema, void>['request']

export class RejectDispute extends Api<RejectDisputeSchema, void> {
  protected schema = rejectDisputeSchema

  protected request: RequestType = async ({ order_id, dispute_id, reason }) => {
    await this.api.post(`/orders/${order_id}/disputes/${dispute_id}/reject`, {
      reason
    })

    return right(undefined)
  }
}
