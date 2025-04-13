export function formatPhone(value: string): string {
  if (!value) return value

  const numbers = value.replace(/\D/g, '').slice(0, 15)

  if (numbers.length < 4) return '+' + numbers

  const ddi = numbers.slice(0, 2)
  const ddd = numbers.slice(2, 4)
  const phone = numbers.slice(4)

  return `+${ddi}${ddd}${phone}`.trim()
}
