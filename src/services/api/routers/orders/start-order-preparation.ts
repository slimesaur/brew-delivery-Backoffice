import { z } from 'zod'

import { right } from 'utils/either'
import { Api } from 'services/api/api'

export const startOrderPreparationSchema = z.object({
  order_id: z.string()
})

export type StartOrderPreparationSchema = z.infer<
  typeof startOrderPreparationSchema
>

type RequestType = Api<StartOrderPreparationSchema, void>['request']

export class StartOrderPreparation extends Api<
  StartOrderPreparationSchema,
  void
> {
  protected schema = startOrderPreparationSchema

  protected request: RequestType = async (parsed) => {
    await this.api.post(`/orders/${parsed.order_id}/start-preparation`, parsed)

    return right(undefined)
  }
}
