import { z } from 'zod'
import { right } from 'utils/either'

import { Api } from '../api'

export const createAccountSchema = z.object({
  name: z.string(),
  email: z.string().email(),
  password: z.string(),
  phone: z.string(),
  document: z.string(),
  company_id: z.string().optional().nullable(),
  is_admin: z.boolean().optional()
})

interface CreateAccountResponse {
  id: string
  name: string
  email: string
  document: string
  phone: string
  is_admin: boolean
  is_employee: boolean
  created_at: string
}

export type CreateAccountSchema = z.infer<typeof createAccountSchema>

export class CreateAccount extends Api<
  CreateAccountSchema,
  CreateAccountResponse
> {
  protected schema = createAccountSchema

  protected async request(parsed: CreateAccountSchema) {
    const { data } = await this.api.post<CreateAccountResponse>(
      '/accounts',
      parsed
    )

    return right(data)
  }
}
