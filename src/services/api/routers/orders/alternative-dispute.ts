import { z } from 'zod'

import { right } from 'utils/either'

import { Api } from 'services/api/api'

export const alternativeDisputeSchema = z.object({
  order_id: z.string(),
  alternative_id: z.string(),
  dispute_id: z.string(),
  data: z.any().optional()
})

type AlternativeDisputeResponse = void

export type AlternativeDisputeSchema = z.infer<typeof alternativeDisputeSchema>

type RequestType = Api<
  AlternativeDisputeSchema,
  AlternativeDisputeResponse
>['request']

export class AlternativeDispute extends Api<
  AlternativeDisputeSchema,
  AlternativeDisputeResponse
> {
  protected schema = alternativeDisputeSchema

  protected request: RequestType = async (parsed) => {
    const { data } = await this.api.post<AlternativeDisputeResponse>(
      `/orders/${parsed.order_id}/alternative`,
      parsed
    )

    return right(data)
  }
}
