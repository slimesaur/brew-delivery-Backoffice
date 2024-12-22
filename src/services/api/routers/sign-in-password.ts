import { z } from 'zod'

import { right } from 'utils/either'

import { Token } from 'dtos'

import { Api } from '../api'

export const signInPasswordSchema = z.object({
  email: z.string().email(),
  password: z.string()
})

interface SignInPasswordResponse extends Token {}

export type SignInPasswordSchema = z.infer<typeof signInPasswordSchema>

export class SignInPassword extends Api<
  SignInPasswordSchema,
  SignInPasswordResponse
> {
  protected schema = signInPasswordSchema

  protected async request(parsed: SignInPasswordSchema) {
    const { data } = await this.api.post<SignInPasswordResponse>(
      '/sessions/password',
      parsed
    )

    this.token = data.access_token
    this.refreshToken = data.refresh_token

    return right(data)
  }
}
