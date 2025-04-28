import { z } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { User } from 'dtos'

export const createAccountSchema = z.object({
  name: z.string(),
  email: z.string().email(),
  password: z.string(),
  phone: z.string(),
  document: z.string(),
  company_id: z.string().optional().nullable(),
  is_admin: z.coerce.boolean().optional(),
  is_blocked: z.coerce.boolean().optional()
})

type CreateAccountResponse = User

type RequestType = Api<CreateAccountSchema, CreateAccountResponse>['request']

export type CreateAccountSchema = z.infer<typeof createAccountSchema>

export class CreateAccount extends Api<
  CreateAccountSchema,
  CreateAccountResponse
> {
  protected schema = createAccountSchema

  protected request: RequestType = async (parsed) => {
    const { data } = await this.api.post<CreateAccountResponse>(
      '/accounts',
      parsed
    )

    return right(data)
  }
}
