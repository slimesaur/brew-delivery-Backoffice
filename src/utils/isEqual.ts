export function isEqual<T>(a: T, b: T, key?: keyof T | string): boolean {
  if (a === null && b === null) return true

  if (a === null || b === null) return false

  if (key && typeof a === 'object' && typeof b === 'object')
    return a[key as keyof typeof a] === b[key as keyof typeof a]

  return JSON.stringify(a) === JSON.stringify(b)
}
