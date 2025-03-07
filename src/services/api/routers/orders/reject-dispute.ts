import { z } from 'zod'

import { right } from 'utils/either'
import { Api } from 'services/api/api'

export const rejectDisputeSchema = z.object({
  order_id: z.string(),
  dispute_id: z.string()
})

export type RejectDisputeSchema = z.infer<typeof rejectDisputeSchema>

type RequestType = Api<RejectDisputeSchema, void>['request']

export class RejectDispute extends Api<RejectDisputeSchema, void> {
  protected schema = rejectDisputeSchema

  protected request: RequestType = async (parsed) => {
    await this.api.post(
      `/orders/${parsed.order_id}/disputes/${parsed.dispute_id}/reject`
    )

    return right(undefined)
  }
}
