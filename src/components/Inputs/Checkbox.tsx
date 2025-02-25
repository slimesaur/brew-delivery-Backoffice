import { Checkbox as Base, CheckboxProps } from '@heroui/react'

export function Checkbox(props: CheckboxProps) {
  return <Base autoComplete="off" size="sm" {...props} />
}
