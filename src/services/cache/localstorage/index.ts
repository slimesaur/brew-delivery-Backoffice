import { CacheRepository, Options } from '../types'

interface Storage<T> {
  value: T
  expiry: number
}

export class LocalStorage extends CacheRepository {
  async set<T>(key: string, value: T, seconds?: number): Promise<void> {
    const storage: Storage<T> = {
      value,
      expiry: seconds ? Date.now() + seconds * 1000 : 0
    }

    localStorage.setItem(key, JSON.stringify(storage))
  }
  async get<T>(key: string, options?: Options): Promise<T | null> {
    const storage = localStorage.getItem(key)

    if (!storage) {
      return null
    }

    const { value, expiry } = JSON.parse(storage) as Storage<T>

    const { useValueExpiry } = options || {}

    if (!useValueExpiry) {
      if (expiry !== 0 && expiry < Date.now()) {
        localStorage.removeItem(key)

        return null
      }
    }

    return Promise.resolve(value)
  }

  async delete(key: string): Promise<void> {
    localStorage.removeItem(key)
  }

  async deletePrefix(prefix: string): Promise<void> {
    const allKeys = Object.keys(localStorage)

    const keysToDelete = allKeys.filter((key) => key.startsWith(prefix))

    await Promise.all(keysToDelete.map(this.delete))
  }
}
