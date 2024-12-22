import { User } from 'dtos/models'

export interface Token {
  access_token: string
  refresh_token: string
  user: User
}
