import { z } from 'zod'

import { right } from 'utils/either'

import { Api } from 'services/api/api'

export const signInRequestCodeSchema = z.object({
  email: z.string().email(),
  mode: z.enum(['sms', 'email'])
})

interface SignInRequestCodeResponse {
  access_token: string
  refresh_token: string
}

export type SignInRequestCodeSchema = z.infer<typeof signInRequestCodeSchema>

type RequestType = Api<
  SignInRequestCodeSchema,
  SignInRequestCodeResponse
>['request']

export class SignInRequestCode extends Api<
  SignInRequestCodeSchema,
  SignInRequestCodeResponse
> {
  protected schema = signInRequestCodeSchema

  protected request: RequestType = async (parsed) => {
    const { data } = await this.api.post<SignInRequestCodeResponse>(
      '/sessions/request-code',
      parsed
    )

    return right(data)
  }
}
