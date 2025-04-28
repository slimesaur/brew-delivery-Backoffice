import { AppError, AppErrorProps } from '../app-error'
import { ErrorCodes } from './enum'

const errorMappingFriendlyMessage = {
  [ErrorCodes.InvalidAttachmentTypeError]: 'tipo de anexo inválido',
  [ErrorCodes.NotPossibleSendCodeError]: 'não foi possível enviar o código',
  [ErrorCodes.UserWithDataBannedError]: 'usuário com dados bloqueados',
  [ErrorCodes.UserWithDocumentInvalid]: 'documento inválido',
  [ErrorCodes.WrongCredentialsError]: 'credenciais inválidas'
}

class BadRequestError extends AppError {
  constructor(data: AppErrorProps) {
    super(data)
    this.errorCode = this.errorCode || 'API_BAD_REQUEST'

    this.friendlyMessage =
      errorMappingFriendlyMessage[
        this.errorCode as keyof typeof errorMappingFriendlyMessage
      ] ||
      data?.message ||
      'algo deu errado'
  }

  static errorCodes = {
    [ErrorCodes.InvalidAttachmentTypeError]: 'tipo de anexo inválido',
    [ErrorCodes.NotPossibleSendCodeError]: 'não foi possível enviar o código',
    [ErrorCodes.UserWithDataBannedError]: 'usuário com dados bloqueados',
    [ErrorCodes.UserWithDocumentInvalid]: 'documento inválido',
    [ErrorCodes.WrongCredentialsError]: 'credenciais inválidas'
  }
}

export { BadRequestError }
