import { ProductLinesList } from '../ProductLinesList'

interface OrderLine {
  product_id: string
  name: string
  sku: string
  quantity: number
  unit_price: number
  subtotal: number
}

interface ProductsStepProps {
  companyId?: string
  lines: OrderLine[]
  onChange: (lines: OrderLine[]) => void
  isQuoting: boolean
}

export function ProductsStep({
  companyId,
  lines,
  onChange,
  isQuoting
}: ProductsStepProps) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold">Produtos</h2>
          {isQuoting && (
            <span className="text-small text-default-400">Calculando...</span>
          )}
        </div>
        <p className="text-sm text-default-500">
          Adicione os produtos do pedido
        </p>
      </div>

      <ProductLinesList
        companyId={companyId}
        lines={lines}
        onChange={onChange}
      />
    </div>
  )
}
