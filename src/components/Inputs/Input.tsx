import { Input as Base, InputProps } from '@heroui/react'

export function Input(props: InputProps) {
  return <Base autoComplete="off" size="sm" {...props} />
}
