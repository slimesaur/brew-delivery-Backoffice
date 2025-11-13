import { Button } from '@heroui/react'
import { PrinterIcon } from '@heroicons/react/24/solid'

import { Order } from 'dtos'

interface Props {
  order: Order
}

export function PrintNFCeButton({ order }: Props) {
  const invoicePdfUrl = order.metadata?.invoice_pdf

  if (!invoicePdfUrl) {
    return null
  }

  const handlePrintNFCe = () => {
    try {
      const printWindow = window.open(
        invoicePdfUrl,
        '_blank',
        'width=800,height=600'
      )

      if (printWindow) {
        printWindow.onload = () => {
          printWindow.print()
        }

        printWindow.onafterprint = () => {
          printWindow.close()
        }

        setTimeout(() => {
          if (!printWindow.closed) {
            printWindow.close()
          }
        }, 60000)
      }
    } catch (error) {
      console.error('Erro ao abrir PDF da NFCe:', error)
    }
  }

  return (
    <Button
      variant="bordered"
      color="secondary"
      onPress={handlePrintNFCe}
      startContent={<PrinterIcon className="size-4" />}
    >
      Impressão de NFCe
    </Button>
  )
}
