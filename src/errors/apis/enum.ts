const enum ErrorCodes {
  // common
  AlreadyExistsError = 'AlreadyExistsError',
  NotAllowedError = 'NotAllowedError',
  ResourceNotFoundError = 'ResourceNotFoundError',
  UserWithoutPermissionError = 'UserWithoutPermissionError',
  EmailBadFormattedError = 'EmailBadFormattedError',
  PhoneBadFormattedError = 'PhoneBadFormattedError',
  InvalidTokenError = 'InvalidTokenError',
  TokenExpiredError = 'TokenExpiredError',
  ZodValidationError = 'ZodValidationError',

  // attachment
  InvalidAttachmentTypeError = 'InvalidAttachmentTypeError',

  // user
  NotPossibleSendCodeError = 'NotPossibleSendCodeError',
  UserWithDataBannedError = 'UserWithDataBannedError',
  UserWithDocumentInvalid = 'UserWithDocumentInvalid',
  WrongCredentialsError = 'WrongCredentialsError'
}

export { ErrorCodes }
