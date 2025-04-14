export interface Options {
  useValueExpiry?: boolean
}
export abstract class CacheRepository {
  abstract set<T>(key: string, value: T, seconds?: number): Promise<void>
  abstract get<T>(key: string, options?: Options): Promise<T | null>
  abstract delete(key: string): Promise<void>
  abstract deletePrefix(prefix: string): Promise<void>
}
