import { z } from 'zod'

import { right } from 'utils/either'
import { Api } from 'services/api/api'

export const acceptDisputeSchema = z.object({
  order_id: z.string(),
  dispute_id: z.string(),
  data: z.any().optional()
})

export type AcceptDisputeSchema = z.infer<typeof acceptDisputeSchema>

type RequestType = Api<AcceptDisputeSchema, void>['request']

export class AcceptDispute extends Api<AcceptDisputeSchema, void> {
  protected schema = acceptDisputeSchema

  protected request: RequestType = async (parsed) => {
    await this.api.post(
      `/orders/${parsed.order_id}/disputes/${parsed.dispute_id}/accept`,
      parsed.data
    )

    return right(undefined)
  }
}
