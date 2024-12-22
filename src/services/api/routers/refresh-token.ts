import { z } from 'zod'

import { Token } from 'dtos'

import { right } from 'utils/either'

import { Api } from '../api'

export const refreshTokenSchema = z.object({
  access_token: z.string(),
  refresh_token: z.string()
})

interface RefreshTokenResponse extends Token {}

export type RefreshTokenSchema = z.infer<typeof refreshTokenSchema>

export class RefreshToken extends Api<
  RefreshTokenSchema,
  RefreshTokenResponse
> {
  protected schema = refreshTokenSchema

  protected async request(parsed: RefreshTokenSchema) {
    const { data } = await this.api.post<RefreshTokenResponse>(
      '/sessions/refresh-token',
      parsed
    )

    this.token = data.access_token
    this.refreshToken = data.refresh_token

    return right(data)
  }
}
