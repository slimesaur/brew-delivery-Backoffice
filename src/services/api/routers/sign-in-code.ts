import { z } from 'zod'

import { right } from 'utils/either'
import { Token } from 'dtos'

import { Api } from '../api'

export const signInCodeSchema = z.object({
  email: z.string().email(),
  code: z.string()
})

interface SignInCodeResponse extends Token {}

export type SignInCodeSchema = z.infer<typeof signInCodeSchema>

export class SignInCode extends Api<SignInCodeSchema, SignInCodeResponse> {
  protected schema = signInCodeSchema

  protected async request(parsed: SignInCodeSchema) {
    const { data } = await this.api.post<SignInCodeResponse>(
      '/sessions/code',
      parsed
    )

    this.token = data.access_token
    this.refreshToken = data.refresh_token

    return right(data)
  }
}
