import { io, Socket } from 'socket.io-client'

export class WebSocketService {
  private static socket: Socket | null = null
  private static token: string | null = null
  private static SOCKET_URL = import.meta.env.VITE_API_URL
  private static listeners: Record<string, (...args: any[]) => void> = {}

  static updateToken(newToken: string) {
    this.token = newToken

    if (this.socket) {
      this.stop()
      this.start()
    }
  }

  static addListener(event: string, callback: (...args: any[]) => void) {
    this.listeners[event] = callback

    if (this.socket) {
      this.socket.on(event, callback)
    }
  }

  static removeListener(event: string) {
    const callback = this.listeners[event]

    if (this.socket && callback) {
      this.socket.off(event, callback)
      delete this.listeners[event]
    }
  }

  static start() {
    if (!this.token) {
      console.warn('WebSocket não iniciad, precisa do token!')

      return
    }

    if (this.socket) {
      console.warn('WebSocket já está conectado!')

      return
    }

    this.socket = io(this.SOCKET_URL, {
      auth: {
        token: `Bearer ${this.token}`
      },
      transports: ['websocket']
    })

    this.socket.on('connect', () => {
      console.log('🔗 WebSocket conectado:', this.socket?.id)

      if (this.socket) {
        for (const [event, callback] of Object.entries(this.listeners)) {
          this.socket.on(event, callback)
        }
      }
    })

    this.socket.on('disconnect', () => {
      if (this.socket) {
        for (const [event, callback] of Object.entries(this.listeners)) {
          this.socket.off(event, callback)
        }
      }
      console.log('❌ WebSocket desconectado')
    })

    this.socket.on('connect_error', (error) => {
      if (this.socket) {
        for (const [event, callback] of Object.entries(this.listeners)) {
          this.socket.off(event, callback)
        }
      }

      console.error('🚨 Erro na conexão WebSocket:', error.message)
    })
  }

  static stop() {
    if (this.socket) {
      this.socket.disconnect()
      this.socket = null
      console.log('🛑 WebSocket desconectado manualmente')
    }
  }
}
