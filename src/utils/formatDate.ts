export const DateFormats = {
  ISO: 'YYYY-MM-DD', // Padrão ISO 8601
  US: 'MM/DD/YYYY', // Formato usado nos EUA
  BR: 'DD/MM/YYYY', // Formato usado no Brasil
  FULL: 'DD de MMMM de YYYY', // Data completa por extenso
  SHORT: 'DD/MMM/YYYY', // Data abreviada
  TIME: 'HH:mm:ss', // Apenas horário
  FULL_DATE_TIME: 'DD/MM/YYYY HH:mm:ss' // Data e horário completos
}

const monthsShort = [
  'jan',
  'fev',
  'mar',
  'abr',
  'mai',
  'jun',
  'jul',
  'ago',
  'set',
  'out',
  'nov',
  'dez'
]

const monthsFull = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro'
]

export function formatDate(
  date: Date | string | number,
  format: string = DateFormats.BR,
  invalidDateMessage: string = 'Invalid date'
): string {
  const parsedDate = new Date(date)

  if (isNaN(parsedDate.getTime())) {
    return invalidDateMessage
  }

  const year = parsedDate.getFullYear()
  const month = (parsedDate.getMonth() + 1).toString().padStart(2, '0')
  const day = parsedDate.getDate().toString().padStart(2, '0')
  const hours = parsedDate.getHours().toString().padStart(2, '0')
  const minutes = parsedDate.getMinutes().toString().padStart(2, '0')
  const seconds = parsedDate.getSeconds().toString().padStart(2, '0')

  const monthShort = monthsShort[parsedDate.getMonth()]
  const monthFull = monthsFull[parsedDate.getMonth()]

  return format
    .replace('YYYY', year.toString())
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds)
    .replace('MMM', monthShort)
    .replace('MMMM', monthFull)
}
