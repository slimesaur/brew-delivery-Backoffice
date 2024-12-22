import { right } from 'utils/either'

import { Api } from '../api'

export class SignOut extends Api<null, null> {
  protected schema = undefined

  protected async request() {
    this.token = ''
    this.refreshToken = ''

    return right(null)
  }
}
