import { z } from 'zod'

import { right } from 'utils/either'
import { Api } from 'services/api/api'

export const listCancellationReasonsSchema = z.object({
  order_id: z.string()
})

export type ListCancellationResponse = Array<{
  cancelCodeId: string
  description: string
}>

export type ListCancellationReasonsSchema = z.infer<
  typeof listCancellationReasonsSchema
>

type RequestType = Api<
  ListCancellationReasonsSchema,
  ListCancellationResponse
>['request']

export class ListCancellationReasons extends Api<
  ListCancellationReasonsSchema,
  ListCancellationResponse
> {
  protected schema = listCancellationReasonsSchema

  protected request: RequestType = async (parsed) => {
    const { data } = await this.api.get(
      `/orders/${parsed.order_id}/cancellation-reasons`
    )

    return right(data)
  }
}
