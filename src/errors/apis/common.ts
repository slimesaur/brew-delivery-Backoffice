import { AppError, AppErrorProps } from '../app-error'

class AlreadyExistsError extends AppError {
  constructor(data: AppErrorProps) {
    super(data)

    const value = data?.metadata?.identifier

    this.friendlyMessage = `Já existe um registro com o mesmo valor: "${value}"`
    this.errorCode = this.errorCode || 'ALREADY_EXISTS_ERROR'
  }
}

class NotAllowedError extends AppError {
  constructor(data: AppErrorProps) {
    super(data)
    this.friendlyMessage = 'Ação não permitida.'
    this.errorCode = this.errorCode || 'NOT_ALLOWED_ERROR'
  }
}

class ResourceNotFoundError extends AppError {
  constructor(data: AppErrorProps) {
    super(data)
    this.friendlyMessage = 'Ops, não encontramos o recurso solicitado.'
    this.errorCode = this.errorCode || 'RESOURCE_NOT_FOUND_ERROR'
  }
}

class UserWithoutPermissionError extends AppError {
  constructor(data: AppErrorProps) {
    super(data)
    this.friendlyMessage = 'Usuário sem permissão para realizar esta ação.'
    this.errorCode = this.errorCode || 'USER_WITHOUT_PERMISSION_ERROR'
  }
}

class EmailBadFormattedError extends AppError {
  constructor(data: AppErrorProps) {
    super(data)
    this.friendlyMessage = 'O formato do e-mail está incorreto.'
    this.errorCode = this.errorCode || 'EMAIL_BAD_FORMATTED_ERROR'
  }
}

class PhoneBadFormattedError extends AppError {
  constructor(data: AppErrorProps) {
    super(data)
    this.friendlyMessage = 'O formato do telefone está incorreto.'
    this.errorCode = this.errorCode || 'PHONE_BAD_FORMATTED_ERROR'
  }
}

class InvalidTokenError extends AppError {
  constructor(data: AppErrorProps) {
    super(data)
    this.friendlyMessage = 'O token é inválido. Por favor, refaça o login.'
    this.errorCode = this.errorCode || 'INVALID_TOKEN_ERROR'
  }
}

class TokenExpiredError extends AppError {
  constructor(data: AppErrorProps) {
    super(data)
    this.friendlyMessage = 'O token expirou. Por favor, refaça o login.'
    this.errorCode = this.errorCode || 'TOKEN_EXPIRED_ERROR'
  }
}

class WrongCredentialsError extends AppError {
  constructor(data: AppErrorProps) {
    super(data)
    this.friendlyMessage = 'Credenciais inválidas.'
    this.errorCode = this.errorCode || 'WRONG_CREDENTIALS_ERROR'
  }
}

export {
  AlreadyExistsError,
  NotAllowedError,
  ResourceNotFoundError,
  UserWithoutPermissionError,
  EmailBadFormattedError,
  PhoneBadFormattedError,
  InvalidTokenError,
  TokenExpiredError,
  WrongCredentialsError
}
