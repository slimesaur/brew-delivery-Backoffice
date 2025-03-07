import { Token } from 'dtos'

import { left, right } from 'utils/either'

import { Api } from 'services/api/api'
import { TokenExpiredError, UserWithoutPermissionError } from 'errors/apis'

type RequestType = Api<undefined, Token>['request']

export class RefreshToken extends Api<undefined, Token> {
  protected schema = undefined

  protected request: RequestType = async () => {
    await this.auth.restore()

    if (!this.token) return left(new TokenExpiredError({}))

    if (!this.token.user.is_admin || !this.token.user.is_employee) {
      return left(new UserWithoutPermissionError({}))
    }

    return right(this.token)
  }
}
