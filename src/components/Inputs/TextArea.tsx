import { Textarea as Base, TextAreaProps } from '@heroui/react'

export function TextArea(props: TextAreaProps) {
  return <Base autoComplete="off" size="sm" {...props} />
}
