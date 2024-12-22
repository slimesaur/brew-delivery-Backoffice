export interface AppErrorProps {
  message?: string
  friendlyMessage?: string
  errorCode?: string
  metadata?: Record<string, any>
  originalError?: unknown
}

class AppError extends Error {
  public name: string
  public message: string
  public friendlyMessage: string
  public stack?: string
  public errorCode?: string
  public timestamp: Date
  public metadata?: Record<string, any>
  public originalError?: unknown

  constructor({
    message,
    friendlyMessage,
    errorCode,
    metadata,
    originalError
  }: AppErrorProps) {
    super(message)
    this.name = this.constructor.name
    this.friendlyMessage =
      friendlyMessage || message || 'Um erro inesperado ocorreu!'
    this.message = message || 'Um erro inesperado ocorreu!'
    this.stack =
      originalError instanceof Error ? originalError.stack : new Error().stack
    this.errorCode = errorCode
    this.timestamp = new Date()
    this.metadata = metadata
    this.originalError = originalError

    Object.setPrototypeOf(this, new.target.prototype)
  }

  static errorCodes: Record<string, string> = {}

  toFormattedToast(): string[] {
    return [this.friendlyMessage]
  }

  toFormattedJSON(): string {
    return JSON.stringify({
      message: this.message,
      friendlyMessage: this.friendlyMessage,
      errorCode: this.errorCode,
      metadata: this.metadata,
      timestamp: this.timestamp,
      originalError: this.originalError
    })
  }
}

export { AppError }
