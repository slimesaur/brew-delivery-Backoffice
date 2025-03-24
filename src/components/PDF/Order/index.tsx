import { useMemo, useRef } from 'react'
import { useReactToPrint } from 'react-to-print'

import { Order } from 'dtos'

import { IfoodPDF } from './Ifood'
import { BackofficePDF } from './Backoffice'

interface Props {
  order: Order
  children?: JSX.Element | ((onPrint: () => void) => JSX.Element)
}

export function OrderPDF({ order, children }: Props) {
  const nfRef = useRef(null)

  const handlePrint = useReactToPrint({
    contentRef: nfRef
  })

  const PDF = useMemo(() => {
    if (order.provider === 'IFOOD') {
      return IfoodPDF
    }

    return BackofficePDF
  }, [order.provider])

  return (
    <>
      <PDF order={order} ref={nfRef} />
      {typeof children === 'function' ? children(handlePrint) : children}
    </>
  )
}
