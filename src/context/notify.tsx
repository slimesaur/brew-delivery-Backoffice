import { toast, ToastOptions } from 'react-toastify'
import { v4 } from 'uuid'

import { useEffectIgnoreFirst } from 'hooks'
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react'
import { Cache } from 'services/cache'

type NotificationItem = {
  message: string
  options?: ToastOptions
  sound?: boolean
  id?: string | number
}

type Song = {
  name: string
  file: string
  selected?: boolean
}

type NotifyType = {
  add: (notification: NotificationItem) => string | number
  remove: (id: string | number) => void
  clear: () => void
  changeSound: (soundName: Song) => void
  songs: Song[]
}

const Songs: Song[] = [
  { name: 'gabriel 1', file: 'gabriel1.ogg' },
  { name: 'gabriel 2', file: 'gabriel2.ogg' },
  { name: 'gabriel 3', file: 'gabriel3.ogg' },
  { name: 'pernalti athletico', file: 'penalti-athletico.ogg' },
  { name: 'sem som', file: '' }
]

const CACHE_KEY = '__notifications'

const getSoundPath = (file: string) => `/sounds/${file}`

const NotifyContext = createContext<NotifyType | undefined>(undefined)

export const NotifyProvider: React.FC<{ children: React.ReactNode }> = ({
  children
}) => {
  const [notifications, setNotifications] = useState<NotificationItem[]>([])
  const [song, setSong] = useState<Song>(Songs[0])

  const audioRef = useRef<HTMLAudioElement | null>(null)
  const isPlayingRef = useRef<boolean>(false)
  const currentSoundRef = useRef<string>('')

  useEffect(() => {
    const cache = new Cache()

    cache.get<Song>(CACHE_KEY, { useValueExpiry: true }).then((cached) => {
      if (cached) {
        setSong(cached)
      }
    })
  }, [])

  useEffectIgnoreFirst(() => {
    const cache = new Cache()

    cache.set(CACHE_KEY, song)
  }, [song])

  useEffect(() => {
    const notificationWithSound = notifications.find((n) => n.sound)

    if (notificationWithSound && song.file) {
      if (!isPlayingRef.current || currentSoundRef.current !== song.file) {
        stopSound()
        playSound(song.file)
      }
    } else {
      stopSound()
    }
  }, [notifications, song])

  const playSound = (file: string) => {
    const audio = new Audio(getSoundPath(file))
    audio.loop = true

    audio
      .play()
      .then(() => {
        audioRef.current = audio
        isPlayingRef.current = true
        currentSoundRef.current = file
      })
      .catch((err) => {
        console.warn('Erro ao tocar som:', err)
      })
  }

  const stopSound = () => {
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
      isPlayingRef.current = false
      currentSoundRef.current = ''
      audioRef.current = null
    }
  }

  const add = useCallback((notification: NotificationItem): string | number => {
    const id = notification.id || v4()

    notification.id = id

    const toastId = toast(notification.message, {
      toastId: notification.id,
      autoClose: 0,
      isLoading: true,
      ...notification.options,
      onClose() {
        setNotifications((prev) => prev.filter((n) => n.id !== id))
      }
    })

    setNotifications((prev) => [...prev, notification])

    return toastId
  }, [])

  const remove = useCallback((id: string | number) => {
    toast.dismiss(id)
    setNotifications((prev) => prev.filter((n) => n.id !== id))
  }, [])

  const clear = useCallback(() => {
    toast.dismiss()
    setNotifications([])
  }, [])

  const changeSound = useCallback(
    (current: Song) => {
      setSong(current)

      add({
        message: 'Som selecionado',
        options: {
          type: 'success',
          isLoading: false
        },
        sound: true
      })
    },
    [add]
  )

  const songs = useMemo(() => {
    return Songs.map((current) => ({
      ...current,
      selected: current.file === song.file
    }))
  }, [song])

  return (
    <NotifyContext.Provider value={{ add, remove, clear, changeSound, songs }}>
      {children}
    </NotifyContext.Provider>
  )
}

export const useNotify = (): NotifyType => {
  const context = useContext(NotifyContext)

  if (!context) {
    throw new Error('useNotify deve ser usado dentro de NotifyProvider')
  }

  return context
}
