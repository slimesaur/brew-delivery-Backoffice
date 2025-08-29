export function formatText(valor: string, mascara: string): string {
  if (!valor) return ''

  let i = 0

  return mascara.replace(/#/g, () => valor[i++] ?? '')
}
