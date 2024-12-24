import { Input as Base, InputProps } from '@nextui-org/react'

export function Input(props: InputProps) {
  return <Base autoComplete="off" {...props} />
}
