import { z, ZodSchema } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'

import { createOrderSchema } from './create-order'
import { Order } from 'dtos'

type QuoteOrderResponse = Order

type RequestType = Api<
  z.infer<typeof createOrderSchema>,
  QuoteOrderResponse
>['request']

export type QuoteOrderSchema = z.infer<typeof createOrderSchema>

export class QuoteOrder extends Api<QuoteOrderSchema, QuoteOrderResponse> {
  protected schema = createOrderSchema as ZodSchema<QuoteOrderSchema>

  protected request: RequestType = async (parsed) => {
    const { data } = await this.api.post<QuoteOrderResponse>(
      '/orders-quote',
      parsed
    )

    return right(data)
  }
}
