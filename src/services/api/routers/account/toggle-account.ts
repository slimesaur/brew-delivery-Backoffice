import { z } from 'zod'

import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { User } from 'dtos'

export const toggleAccountSchema = z.object({
  account_id: z.string()
})

type ToggleAccountResponse = User

export type ToggleAccountSchema = z.infer<typeof toggleAccountSchema>

type RequestType = Api<ToggleAccountSchema, ToggleAccountResponse>['request']

export class ToggleAccount extends Api<
  ToggleAccountSchema,
  ToggleAccountResponse
> {
  protected schema = toggleAccountSchema

  protected request: RequestType = async (parsed) => {
    const { data } = await this.api.post<ToggleAccountResponse>(
      `/accounts/${parsed.account_id}/toggle`,
      parsed
    )

    return right(data)
  }
}
