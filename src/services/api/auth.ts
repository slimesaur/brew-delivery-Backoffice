import { z } from 'zod'

import { Token } from 'dtos'

import { Cache } from 'services/cache'

import axios from 'axios'
import { WebSocketService } from './websocket'

export const refreshTokenSchema = z.object({
  access_token: z.string(),
  refresh_token: z.string()
})

export class Auth {
  private static INSTANCE: Auth
  private static AUTH_KEY = '__auth__'

  public static api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    withCredentials: true
  })

  private static auth = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    withCredentials: true
  })

  private _token: Token | null
  private cache: Cache

  get api() {
    return Auth.api
  }

  private get auth() {
    return Auth.auth
  }

  get token() {
    return this._token
  }

  set token(data: Token | null) {
    this._token = data

    if (this.token) {
      WebSocketService.updateToken(this.token.access_token)
      this.api.defaults.headers.common.Authorization = `Bearer ${this.token.access_token}`
      void this.cache.set(Auth.AUTH_KEY, this.token)
    } else {
      this.cache.delete(Auth.AUTH_KEY)
    }
  }

  private constructor() {
    this._token = null
    this.cache = new Cache()

    this.api.interceptors.request.use(async (config) => {
      const isInvalid = this.isInvalid()

      if (isInvalid) {
        await this.restore()
      }

      if (this.token) {
        config.headers.Authorization = `Bearer ${this.token.access_token}`
      }

      return config
    })
  }

  public static getInstance(): Auth {
    if (!this.INSTANCE) this.INSTANCE = new Auth()

    return this.INSTANCE
  }

  async restore() {
    if (!this.token) {
      const token = await this.cache.get<Token>(Auth.AUTH_KEY)

      if (!token) return null

      this.token = token
    }

    const parsed = await this.requestToken()

    this.token = parsed

    return this.token
  }

  isInvalid() {
    if (!this.token) return true

    const now = new Date()
    now.setSeconds(now.getSeconds() + 60)

    return this.token.expires_at < now.getTime()
  }

  async requestToken(): Promise<Token | null> {
    try {
      if (!this.token) return null

      const { data } = await this.auth.post<Token>('/sessions/refresh-token', {
        access_token: this.token.access_token,
        refresh_token: this.token.refresh_token
      })

      const expiresAt = new Date()

      expiresAt.setSeconds(
        expiresAt.getSeconds() + (data.expires_at || 60 * 60)
      )

      return {
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        expires_at: expiresAt.getTime(),
        user: data.user
      }
    } catch {
      return null
    }
  }
}
