import { InputOtp as Base, InputOtpProps } from '@nextui-org/react'

export function InputOtp(props: InputOtpProps) {
  return <Base autoComplete="off" {...props} />
}
