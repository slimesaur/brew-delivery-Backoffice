import { AppError, AppErrorProps } from './app-error'

export class TokenExpiredError extends AppError {
  constructor(data: AppErrorProps) {
    super(data)

    this.friendlyMessage = 'Login expirado. Faça login novamente.'
  }
}
