import { AppError, AppErrorProps } from './app-error'

export class ZodError extends AppError {
  constructor(data: AppErrorProps) {
    super(data)

    this.friendlyMessage = 'Por favor verifique os campos informados.'
    this.message = 'Erro de validação'
  }

  toFormattedToast(): string[] {
    const messages = super.toFormattedToast()

    if (Array.isArray(this.metadata)) {
      this.metadata.forEach((error) => {
        const message = `Campo ${error.path.join('.')}: ${error.message}`

        messages.push(message)
      })
    }

    return messages
  }
}
