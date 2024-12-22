import { AppError, AppErrorProps } from '../app-error'

class InternalError extends AppError {
  constructor(data: AppErrorProps) {
    super(data)
    this.friendlyMessage = 'Oops! Algo deu errado. Tente novamente mais tarde.'
    this.errorCode = this.errorCode || 'API_INTERNAL_ERROR'
  }
}

class NotImplementedError extends AppError {
  constructor(data: AppErrorProps) {
    super(data)
    this.friendlyMessage =
      'A funcionalidade solicitada ainda não foi implementada.'
    this.errorCode = this.errorCode || 'API_NOT_IMPLEMENTED'
  }
}

class BadGatewayError extends AppError {
  constructor(data: AppErrorProps) {
    super(data)
    this.friendlyMessage =
      'Recebemos uma resposta inválida do servidor upstream.'
    this.errorCode = this.errorCode || 'API_BAD_GATEWAY'
  }
}

class ServiceUnavailableError extends AppError {
  constructor(data: AppErrorProps) {
    super(data)
    this.friendlyMessage =
      'O serviço está temporariamente indisponível. Tente novamente mais tarde.'
    this.errorCode = this.errorCode || 'API_SERVICE_UNAVAILABLE'
  }
}

class GatewayTimeoutError extends AppError {
  constructor(data: AppErrorProps) {
    super(data)
    this.friendlyMessage =
      'O servidor demorou muito para responder. Tente novamente mais tarde.'
    this.errorCode = this.errorCode || 'API_GATEWAY_TIMEOUT'
  }
}

class HTTPVersionNotSupportedError extends AppError {
  constructor(data: AppErrorProps) {
    super(data)
    this.friendlyMessage = 'A versão do protocolo HTTP usada não é suportada.'
    this.errorCode = this.errorCode || 'API_HTTP_VERSION_NOT_SUPPORTED'
  }
}

class VariantAlsoNegotiatesError extends AppError {
  constructor(data: AppErrorProps) {
    super(data)
    this.friendlyMessage = 'Ocorreu um erro durante a negociação de conteúdo.'
    this.errorCode = this.errorCode || 'API_VARIANT_ALSO_NEGOTIATES'
  }
}

class InsufficientStorageError extends AppError {
  constructor(data: AppErrorProps) {
    super(data)
    this.friendlyMessage =
      'O servidor não tem espaço suficiente para processar a solicitação.'
    this.errorCode = this.errorCode || 'API_INSUFFICIENT_STORAGE'
  }
}

class LoopDetectedError extends AppError {
  constructor(data: AppErrorProps) {
    super(data)
    this.friendlyMessage = 'Foi detectado um loop ao processar a solicitação.'
    this.errorCode = this.errorCode || 'API_LOOP_DETECTED'
  }
}

class NotExtendedError extends AppError {
  constructor(data: AppErrorProps) {
    super(data)
    this.friendlyMessage =
      'A solicitação precisa ser estendida para atender aos requisitos do servidor.'
    this.errorCode = this.errorCode || 'API_NOT_EXTENDED'
  }
}

class NetworkAuthenticationRequiredError extends AppError {
  constructor(data: AppErrorProps) {
    super(data)
    this.friendlyMessage =
      'Autenticação de rede necessária. Por favor, autentique-se para continuar.'
    this.errorCode = this.errorCode || 'API_NETWORK_AUTHENTICATION_REQUIRED'
  }
}

export {
  InternalError,
  NotImplementedError,
  BadGatewayError,
  ServiceUnavailableError,
  GatewayTimeoutError,
  HTTPVersionNotSupportedError,
  VariantAlsoNegotiatesError,
  InsufficientStorageError,
  LoopDetectedError,
  NotExtendedError,
  NetworkAuthenticationRequiredError
}
