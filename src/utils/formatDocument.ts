import { cnpj, cpf } from 'cpf-cnpj-validator'

export function formatDocument(value: string): string {
  if (!value) return value

  if (cpf.isValid(value)) return cpf.format(value)

  if (cnpj.isValid(value)) return cnpj.format(value)

  return value
}
