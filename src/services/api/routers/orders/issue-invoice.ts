import { z } from 'zod'

import { right } from 'utils/either'
import { Api } from 'services/api/api'

export const issueInvoiceSchema = z.object({
  order_id: z.string()
})

export type IssueInvoiceSchema = z.infer<typeof issueInvoiceSchema>

type RequestType = Api<IssueInvoiceSchema, void>['request']

export class IssueInvoice extends Api<IssueInvoiceSchema, void> {
  protected schema = issueInvoiceSchema

  protected request: RequestType = async (parsed) => {
    await this.api.post(`/orders/${parsed.order_id}/issue-invoice`, parsed)

    return right(undefined)
  }
}
