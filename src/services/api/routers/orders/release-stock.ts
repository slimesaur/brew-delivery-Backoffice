import { z } from 'zod'

import { right } from 'utils/either'
import { Api } from 'services/api/api'

export const releaseStockSchema = z.object({
  order_id: z.string()
})

export type ReleaseStockSchema = z.infer<typeof releaseStockSchema>

type RequestType = Api<ReleaseStockSchema, void>['request']

export class ReleaseStock extends Api<ReleaseStockSchema, void> {
  protected schema = releaseStockSchema

  protected request: RequestType = async (parsed) => {
    await this.api.post(`/orders/${parsed.order_id}/release-stock`, parsed)

    return right(undefined)
  }
}
