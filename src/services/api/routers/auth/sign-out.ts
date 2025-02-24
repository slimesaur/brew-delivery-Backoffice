import { right } from 'utils/either'

import { Api } from 'services/api/api'

type RequestType = Api<null, null>['request']

export class SignOut extends Api<null, null> {
  protected schema = undefined

  protected request: RequestType = async () => {
    this.token = null

    return right(null)
  }
}
