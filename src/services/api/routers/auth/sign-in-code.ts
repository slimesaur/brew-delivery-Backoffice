import { z } from 'zod'

import { left, right } from 'utils/either'
import { Token } from 'dtos'

import { Api } from 'services/api/api'
import { UserWithoutPermissionError } from 'errors/apis'

export const signInCodeSchema = z.object({
  email: z.string().email(),
  code: z.string()
})

interface SignInCodeResponse extends Token {}

export type SignInCodeSchema = z.infer<typeof signInCodeSchema>

type RequestType = Api<SignInCodeSchema, SignInCodeResponse>['request']

export class SignInCode extends Api<SignInCodeSchema, SignInCodeResponse> {
  protected schema = signInCodeSchema

  protected request: RequestType = async (parsed) => {
    const { data } = await this.api.post<SignInCodeResponse>(
      '/sessions/code',
      parsed
    )

    if (!data.user.is_admin && !data.user.is_employee) {
      return left(new UserWithoutPermissionError({}))
    }

    const expiresAt = new Date()

    expiresAt.setSeconds(expiresAt.getSeconds() + (data.expires_at || 60 * 60))

    data.expires_at = expiresAt.getTime()

    this.token = data

    return right(data)
  }
}
