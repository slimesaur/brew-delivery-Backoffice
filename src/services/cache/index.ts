import { LocalStorage } from './localstorage'
import { CacheRepository } from './types'

class Cache extends LocalStorage implements CacheRepository {}

export { Cache }
