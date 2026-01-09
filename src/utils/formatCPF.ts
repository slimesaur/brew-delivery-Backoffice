import { cpf } from 'cpf-cnpj-validator'

export function formatCPF(value: string): string {
  if (!value) return value

  // Remove tudo que não é número e limita a 11 dígitos
  const numbers = value.replace(/\D/g, '').slice(0, 11)

  // Se tiver 11 dígitos, usa o formatador da biblioteca
  if (numbers.length === 11) {
    return cpf.format(numbers)
  }

  // Para digitação parcial, aplica máscara progressiva manualmente
  if (numbers.length <= 3) return numbers

  if (numbers.length <= 6) return `${numbers.slice(0, 3)}.${numbers.slice(3)}`

  if (numbers.length <= 9)
    return `${numbers.slice(0, 3)}.${numbers.slice(3, 6)}.${numbers.slice(6)}`

  return `${numbers.slice(0, 3)}.${numbers.slice(3, 6)}.${numbers.slice(
    6,
    9
  )}-${numbers.slice(9)}`
}
