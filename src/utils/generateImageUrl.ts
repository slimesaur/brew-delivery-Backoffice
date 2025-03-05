export function generateImageUrl(path: string): string {
  return import.meta.env.VITE_IMAGE_URL + path
}
