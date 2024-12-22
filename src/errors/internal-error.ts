import { AppError, AppErrorProps } from './app-error'

class InternalError extends AppError {
  constructor(data: AppErrorProps) {
    super(data)

    this.friendlyMessage = 'Oops! Algo deu errado. Tente novamente mais tarde.'
    this.errorCode = this.errorCode || 'INTERNAL_ERROR'
  }
}

export { InternalError }
