import { useEffect, useRef } from 'react'

type UsePollingOptions = {
  callback: () => void | Promise<void>
  interval: number
  enabled?: boolean
  immediate?: boolean
}

export function usePolling({
  callback,
  interval,
  enabled = true,
  immediate = true
}: UsePollingOptions) {
  const savedCallback = useRef(callback)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    savedCallback.current = callback
  }, [callback])

  useEffect(() => {
    if (!enabled) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }

      return
    }

    const tick = async () => {
      await savedCallback.current()
    }

    if (immediate) {
      void tick()
    }

    intervalRef.current = setInterval(() => {
      void tick()
    }, interval)

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
  }, [enabled, interval, immediate])

  return {
    stop: () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    },
    restart: () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }

      const tick = async () => {
        await savedCallback.current()
      }

      void tick()
      intervalRef.current = setInterval(() => {
        void tick()
      }, interval)
    }
  }
}
