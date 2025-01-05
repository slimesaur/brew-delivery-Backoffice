export abstract class CacheRepository {
  abstract set<T>(key: string, value: T, seconds?: number): Promise<void>
  abstract get<T>(key: string): Promise<T | null>
  abstract delete(key: string): Promise<void>
  abstract deletePrefix(prefix: string): Promise<void>
}
