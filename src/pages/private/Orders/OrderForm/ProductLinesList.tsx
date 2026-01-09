import { useState, useEffect, useMemo } from 'react'
import {
  Button,
  Input,
  Autocomplete,
  AutocompleteItem,
  useDisclosure
} from '@heroui/react'
import { useInfiniteScroll } from '@heroui/use-infinite-scroll'
import { PlusIcon, TrashIcon } from '@heroicons/react/24/solid'
import { toast } from 'react-toastify'

import {
  CreateProductProduct,
  GetProductProducts,
  ToggleProductProduct
} from 'services/api'
import { ModalDelete } from 'components/Modal/Delete'
import { Amount } from 'utils'
import { useDebounce, useEffectIgnoreFirst, useServiceList } from 'hooks'
import { ProductProduct } from 'dtos'

interface OrderLine {
  product_id: string
  name: string
  sku: string
  quantity: number
  unit_price: number
  subtotal: number
}

interface Props {
  companyId?: string
  lines: OrderLine[]
  onChange: (lines: OrderLine[]) => void
}

export function ProductLinesList({ companyId, lines, onChange }: Props) {
  const [isOpen, setIsOpen] = useState(false)
  const [text, setText] = useState('')
  const [selectedProductId, setSelectedProductId] = useState<string>('')
  const [quantity, setQuantity] = useState<number>(1)
  const [unitPrice, setUnitPrice] = useState<number>(0)

  const [pendingInactiveProduct, setPendingInactiveProduct] =
    useState<ProductProduct | null>(null)

  const {
    isOpen: isActivateModalOpen,
    onOpen: onActivateModalOpen,
    onOpenChange: onActivateModalOpenChange
  } = useDisclosure()

  const {
    data: products,
    hasMore,
    loading,
    onLoadMore,
    updateParams
  } = useServiceList({
    klass: GetProductProducts,
    params: {
      filter: {
        desactive: false,
        company_id: companyId
      },
      limit: 50
    },
    loadOnStart: !!companyId
  })

  const [, scrollerRef] = useInfiniteScroll({
    hasMore,
    isEnabled: isOpen,
    shouldUseLoader: true,
    onLoadMore
  })

  const textDebounce = useDebounce(text, 1000)

  useEffectIgnoreFirst(() => {
    updateParams((prev) => ({
      ...prev,
      filter: {
        ...prev.filter,
        search: textDebounce,
        desactive: false,
        company_id: companyId
      }
    }))
  }, [textDebounce])

  const addProductToLines = (product: (typeof products)[0]) => {
    const subtotal = quantity * unitPrice

    const newLine: OrderLine = {
      product_id: product.product_template_id,
      name: product.name,
      sku: product.sku || '',
      quantity,
      unit_price: unitPrice,
      subtotal
    }

    onChange([...lines, newLine])

    setSelectedProductId('')
    setQuantity(1)
    setUnitPrice(0)
  }

  const handleActivateAndAdd = async () => {
    if (!pendingInactiveProduct) return

    let result

    if (
      pendingInactiveProduct.id === pendingInactiveProduct.product_template_id
    ) {
      const service = new CreateProductProduct({
        price: 0,
        product_template_id: pendingInactiveProduct.id,
        active: true,
        company_id: companyId
      })

      result = await service.execute()
    } else {
      const service = new ToggleProductProduct({
        product_product_id: pendingInactiveProduct.id
      })
      result = await service.execute()
    }

    if (result.isLeft()) {
      toast.error('Erro ao ativar o produto')
      setPendingInactiveProduct(null)

      return
    }

    const product = products.find((p) => p.id === pendingInactiveProduct.id)

    if (product) {
      addProductToLines(product)
    }

    toast.success('Produto ativado com sucesso')
    setPendingInactiveProduct(null)
  }

  const handleAddProduct = () => {
    const product = products.find((p) => p.id === selectedProductId)

    if (!product) return

    if (!product.active) {
      setPendingInactiveProduct(product)
      onActivateModalOpen()

      return
    }

    addProductToLines(product)
  }

  const handleRemoveLine = (index: number) => {
    const newLines = lines.filter((_, i) => i !== index)
    onChange(newLines)
  }

  const handleUpdateQuantity = (index: number, newQuantity: number) => {
    const newLines = [...lines]
    newLines[index].quantity = newQuantity
    newLines[index].subtotal = newQuantity * newLines[index].unit_price
    onChange(newLines)
  }

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === selectedProductId),
    [products, selectedProductId]
  )

  useEffect(() => {
    if (selectedProduct) {
      const price = selectedProduct.price || selectedProduct.standard_price
      setUnitPrice(new Amount({ amount: price }).float)
    }
  }, [selectedProductId, selectedProduct])

  const total = lines.reduce((acc, line) => acc + line.subtotal, 0)

  return (
    <div className="flex flex-col gap-4">
      {lines.length > 0 && (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <p className="font-semibold">Produtos Adicionados</p>
            <p className="text-small text-default-500">
              {lines.length} produto(s)
            </p>
          </div>

          <div className="flex flex-col gap-2">
            {lines.map((line, index) => (
              <div
                key={index}
                className="flex items-center justify-between rounded-lg border p-3"
              >
                <div className="flex-1">
                  <p className="font-semibold">{line.name}</p>
                  <p className="text-small text-default-500">SKU: {line.sku}</p>
                  <p className="text-small">
                    {new Amount({ amount: line.unit_price }).formatted} x{' '}
                    {line.quantity} ={' '}
                    {new Amount({ amount: line.subtotal }).formatted}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    size="sm"
                    value={String(line.quantity)}
                    onValueChange={(v) =>
                      handleUpdateQuantity(index, Number(v) || 0)
                    }
                    min="1"
                    className="w-20"
                  />

                  <Button
                    size="sm"
                    color="danger"
                    variant="light"
                    isIconOnly
                    onPress={() => handleRemoveLine(index)}
                  >
                    <TrashIcon className="size-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-end border-t p-3">
            <p className="text-lg font-semibold">
              Subtotal: {new Amount({ amount: total }).formatted}
            </p>
          </div>
        </div>
      )}
      <div className="flex flex-col gap-3 rounded-lg border p-4">
        <p className="font-semibold">Adicionar Produto</p>

        <Autocomplete
          scrollRef={scrollerRef}
          items={products}
          isLoading={loading}
          label="Produto"
          placeholder="Digite o nome do produto"
          onOpenChange={setIsOpen}
          onInputChange={setText}
          selectedKey={selectedProductId}
          onSelectionChange={(key) => setSelectedProductId(key as string)}
        >
          {(item) => (
            <AutocompleteItem
              key={item.id}
              textValue={item.name}
              aria-label={item.name}
            >
              <div className="flex flex-col">
                <span className="font-semibold">{item.name}</span>
                <span className="text-small text-default-500">
                  SKU: {item.sku || 'S/SKU'} -{' '}
                  {
                    new Amount({
                      amount: item.price || item.standard_price
                    }).formatted
                  }
                </span>
              </div>
            </AutocompleteItem>
          )}
        </Autocomplete>

        <div className="flex gap-2">
          <Input
            type="number"
            label="Quantidade"
            value={String(quantity)}
            onValueChange={(v) => setQuantity(Number(v) || 0)}
            min="1"
            className="flex-1"
          />

          <Input
            type="number"
            label="Preço Unitário"
            value={String(unitPrice)}
            onValueChange={(v) => setUnitPrice(Number(v) || 0)}
            min="0"
            step="0.01"
            className="flex-1"
            startContent={<span className="text-small">R$</span>}
          />

          <Input
            label="Subtotal"
            value={new Amount({ amount: quantity * unitPrice }).formatted}
            isReadOnly
            className="flex-1"
          />
        </div>

        <Button
          color="primary"
          startContent={<PlusIcon className="size-4" />}
          onPress={handleAddProduct}
          isDisabled={!selectedProductId || quantity <= 0 || unitPrice <= 0}
        >
          Adicionar
        </Button>
      </div>

      <ModalDelete
        isOpen={isActivateModalOpen}
        onOpenChange={onActivateModalOpenChange}
        status="active"
        name={pendingInactiveProduct?.name || ''}
        customMessage={`O produto "${pendingInactiveProduct?.name}" está inativo. Deseja ativá-lo para adicionar ao pedido?`}
        onConfirm={handleActivateAndAdd}
      />
    </div>
  )
}
