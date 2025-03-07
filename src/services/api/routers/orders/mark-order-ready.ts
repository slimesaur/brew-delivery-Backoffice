import { z } from 'zod'

import { right } from 'utils/either'
import { Api } from 'services/api/api'

export const markOrderReadySchema = z.object({
  order_id: z.string()
})

export type MarkOrderReadySchema = z.infer<typeof markOrderReadySchema>

type RequestType = Api<MarkOrderReadySchema, void>['request']

export class MarkOrderReady extends Api<MarkOrderReadySchema, void> {
  protected schema = markOrderReadySchema

  protected request: RequestType = async (parsed) => {
    await this.api.post(`/orders/${parsed.order_id}/mark-ready`, parsed)

    return right(undefined)
  }
}
