import axios from 'axios'
import { ZodSchema, ZodError as ZodErrorBase } from 'zod'

import { Cache } from 'services/cache'
import { Either, left, right } from 'utils/either'
import { AppError, InternalError, ZodError } from 'errors/index'
import { Token } from 'dtos'

import { Parser } from './api-errors'
import { Auth } from './auth'

export abstract class Api<
  Data,
  SuccessResult,
  ErrorResult extends AppError = AppError
> {
  protected readonly cache: Cache
  protected schema?: ZodSchema<Data>
  public data?: Data

  private static auth = Auth.getInstance()

  constructor(data?: Data) {
    this.cache = new Cache()
    this.data = (data || null) as Data
  }

  protected get api() {
    return Api.auth.api
  }

  protected get auth() {
    return Api.auth
  }

  protected get token() {
    return Api.auth.token
  }

  protected set token(token: Token | null) {
    Api.auth.token = token
  }

  protected abstract request(
    parsed: Data
  ): Promise<Either<ErrorResult, SuccessResult>>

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

  public async validate(): Promise<Either<ZodError, Data>> {
    if (!this.schema) return right(null as Data)

    try {
      const parsed = await this.schema.parse(this.data)

      return right(parsed)
    } catch (error) {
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
