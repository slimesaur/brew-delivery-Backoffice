import { z } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { User } from 'dtos'

export const updateAccountSchema = z.object({
  id: z.string(),
  name: z.string().optional(),
  email: z.string().email().optional(),
  password: z.string().optional(),
  phone: z.string().optional(),
  document: z.string().optional(),
  company_id: z.string().optional().nullable(),
  is_admin: z.coerce.boolean().optional(),
  is_blocked: z.coerce.boolean().optional()
})

type UpdateAccountResponse = User

export type UpdateAccountSchema = z.infer<typeof updateAccountSchema>

type RequestType = Api<UpdateAccountSchema, UpdateAccountResponse>['request']

export class UpdateAccount extends Api<
  UpdateAccountSchema,
  UpdateAccountResponse
> {
  protected schema = updateAccountSchema

  protected request: RequestType = async ({ id, ...parsed }) => {
    const { data } = await this.api.patch<UpdateAccountResponse>(
      `/accounts/${id}`,
      { ...parsed, company_id: parsed.company_id || null }
    )

    return right(data)
  }
}
