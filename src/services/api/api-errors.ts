import { ApiError, AppError, ZodError } from 'errors'

const errorMapping: Record<string, typeof AppError> = {
  [ApiError.ErrorCodes.AlreadyExistsError]: ApiError.AlreadyExistsError,
  [ApiError.ErrorCodes.NotAllowedError]: ApiError.NotAllowedError,
  [ApiError.ErrorCodes.ResourceNotFoundError]: ApiError.ResourceNotFoundError,
  [ApiError.ErrorCodes.UserWithoutPermissionError]:
    ApiError.UserWithoutPermissionError,
  [ApiError.ErrorCodes.EmailBadFormattedError]: ApiError.EmailBadFormattedError,
  [ApiError.ErrorCodes.PhoneBadFormattedError]: ApiError.PhoneBadFormattedError,
  [ApiError.ErrorCodes.InvalidTokenError]: ApiError.InvalidTokenError,
  [ApiError.ErrorCodes.TokenExpiredError]: ApiError.TokenExpiredError,
  [ApiError.ErrorCodes.WrongCredentialsError]: ApiError.WrongCredentialsError,
  [ApiError.ErrorCodes.ZodValidationError]: ZodError
}

const errorMappingStatusCode: Record<number, typeof AppError> = {
  400: ApiError.BadRequestError,
  500: ApiError.InternalError,
  501: ApiError.NotImplementedError,
  502: ApiError.BadGatewayError,
  503: ApiError.ServiceUnavailableError,
  504: ApiError.GatewayTimeoutError,
  505: ApiError.HTTPVersionNotSupportedError,
  506: ApiError.VariantAlsoNegotiatesError,
  507: ApiError.InsufficientStorageError,
  508: ApiError.LoopDetectedError,
  510: ApiError.NotExtendedError,
  511: ApiError.NetworkAuthenticationRequiredError
}

class Parser {
  static parse(
    statusCode: number,
    message: string,
    error: { name: string; details?: Record<string, any> },
    originalError: unknown
  ): AppError {
    let errorClass = errorMapping[error.name as ApiError.ErrorCodes]

    if (!errorClass) {
      Object.values(ApiError).forEach((current) => {
        if ('errorCodes' in current)
          if (error.name in current.errorCodes) errorClass = current
      })
    }

    if (!errorClass && statusCode in errorMappingStatusCode)
      errorClass = errorMappingStatusCode[statusCode]

    if (!errorClass) errorClass = ApiError.InternalError

    return new errorClass({
      message,
      originalError,
      metadata: error.details,
      errorCode: error.name as ApiError.ErrorCodes
    })
  }
}

export { Parser }
