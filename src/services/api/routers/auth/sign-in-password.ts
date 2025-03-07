import { z } from 'zod'

import { left, right } from 'utils/either'

import { Token } from 'dtos'

import { Api } from 'services/api/api'
import { UserWithoutPermissionError } from 'errors/apis'

export const signInPasswordSchema = z.object({
  email: z.string().email(),
  password: z.string()
})

interface SignInPasswordResponse extends Token {}

export type SignInPasswordSchema = z.infer<typeof signInPasswordSchema>

type RequestType = Api<SignInPasswordSchema, SignInPasswordResponse>['request']

export class SignInPassword extends Api<
  SignInPasswordSchema,
  SignInPasswordResponse
> {
  protected schema = signInPasswordSchema

  protected request: RequestType = async (parsed) => {
    const { data } = await this.api.post<SignInPasswordResponse>(
      '/sessions/password',
      parsed
    )

    if (!data.user.is_admin || !data.user.is_employee) {
      return left(new UserWithoutPermissionError({}))
    }

    const expiresAt = new Date()

    expiresAt.setSeconds(expiresAt.getSeconds() + (data.expires_at || 60 * 60))

    data.expires_at = expiresAt.getTime()

    this.token = data

    return right(data)
  }
}
