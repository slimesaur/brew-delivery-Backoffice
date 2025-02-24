import { z } from 'zod'

import { right } from 'utils/either'
import { Token } from 'dtos'

import { Api } from 'services/api/api'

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

    const expiresAt = new Date()

    expiresAt.setSeconds(expiresAt.getSeconds() + (data.expires_at || 60 * 60))

    data.expires_at = expiresAt.getTime()

    this.token = data

    return right(data)
  }
}
