import axios from 'axios'
import { ZodSchema, ZodError as ZodErrorBase } from 'zod'

import { Cache } from 'services/cache'
import { Either, left, right } from 'utils/either'
import { AppError, InternalError, ZodError } from 'errors/index'
import { Parser } from './api-errors'

export abstract class Api<
  Data,
  SuccessResult,
  ErrorResult extends AppError = AppError
> {
  protected readonly cache: Cache
  protected schema?: ZodSchema<Data>
  protected data?: Data

  private static axios = axios.create({
    baseURL: 'http://localhost:3333', //import.meta.env.API_URL,
    withCredentials: true
  })

  private static token: string = ''
  private static refreshToken: string = ''

  constructor(data: Data) {
    this.cache = new Cache()
    this.data = data
  }

  protected get api() {
    return Api.axios
  }

  protected get token() {
    return Api.token
  }

  protected set token(token: string) {
    Api.token = token
    this.api.defaults.headers.Authorization = `Bearer ${token}`
  }

  protected get refreshToken() {
    return Api.refreshToken
  }

  protected set refreshToken(token: string) {
    Api.refreshToken = token
  }

  protected abstract request(
    parsed: Data | null
  ): Promise<Either<unknown, SuccessResult>>

  public async execute(): Promise<
    Either<ErrorResult | ZodError | AppError, SuccessResult>
  > {
    const parsed = await this.validate()

    if (parsed.isLeft()) return left(parsed.value)

    try {
      const response = await this.request(parsed.value)

      return response as Either<
        ErrorResult | ZodError | AppError,
        SuccessResult
      >
    } catch (error) {
      return left(this.handleError(error))
    }
  }

  public async validate(): Promise<Either<ZodError, Data | null>> {
    if (!this.schema) return right(null)

    try {
      const parsed = await this.schema.parse(this.data)

      return right(parsed)
    } catch (error) {
      console.log('error', error)

      return left(new ZodError({ originalError: error }))
    }
  }

  private handleError(error: unknown): AppError {
    try {
      if (error instanceof AppError) {
        return error
      }

      if (error instanceof ZodErrorBase) {
        return new ZodError({ originalError: error })
      }

      if (axios.isAxiosError(error)) {
        const { response, status } = error

        if (response && status) {
          const { message, error: info } = response.data

          const parsed = Parser.parse(status, message, info, error)

          if (parsed) {
            return parsed
          }
        }
      }

      return new InternalError({
        originalError: error,
        errorCode: 'UnknownError'
      })
    } catch (innerError) {
      console.error('Error while handling error', innerError)

      return new InternalError({
        originalError: innerError,
        metadata: { error },
        errorCode: 'UnexpectedError'
      })
    }
  }
}
