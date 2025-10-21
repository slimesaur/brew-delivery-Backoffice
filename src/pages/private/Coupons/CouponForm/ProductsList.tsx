import { useState } from 'react'
import { Button, Autocomplete, AutocompleteItem } from '@heroui/react'
import { useInfiniteScroll } from '@heroui/use-infinite-scroll'
import { PlusIcon, TrashIcon } from '@heroicons/react/24/solid'

import { GetProductTemplates } from 'services/api'
import { useDebounce, useEffectIgnoreFirst, useServiceList } from 'hooks'

interface ProductItem {
  id: string
  name: string
}

interface Props {
  products: ProductItem[]
  onChange: (products: ProductItem[]) => void
  isRequired?: boolean
}

export function ProductsList({ products, onChange, isRequired }: Props) {
  const [isOpen, setIsOpen] = useState(false)
  const [text, setText] = useState('')
  const [selectedProductId, setSelectedProductId] = useState<string>('')

  const {
    data: availableProducts,
    hasMore,
    loading,
    onLoadMore,
    updateParams
  } = useServiceList({
    klass: GetProductTemplates,
    params: {
      filter: { desactive: false },
      limit: 50
    }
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
        name: textDebounce,
        sku: textDebounce,
        desactive: false
      }
    }))
  }, [textDebounce, updateParams])

  const handleAddProduct = () => {
    const product = availableProducts.find((p) => p.id === selectedProductId)

    if (!product) return

    // Verifica se o produto já está na lista
    if (products.some((p) => p.id === product.id)) {
      return
    }

    const newProduct: ProductItem = {
      id: product.id,
      name: product.name
    }

    onChange([...products, newProduct])

    setSelectedProductId('')
    setText('')
  }

  const handleRemoveProduct = (index: number) => {
    const newProducts = products.filter((_, i) => i !== index)
    onChange(newProducts)
  }

  const canAdd = selectedProductId !== ''

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex w-full flex-col gap-4 rounded-lg border border-default-200 p-4">
        <p className="text-sm font-medium">
          Adicionar Produto (Template){' '}
          {isRequired && <span className="text-danger">*</span>}
        </p>

        <div className="flex w-full flex-row gap-2">
          <Autocomplete
            name="product_search"
            label="Buscar produto"
            placeholder="Digite o nome ou SKU do produto"
            scrollRef={scrollerRef}
            items={availableProducts}
            isLoading={loading}
            selectedKey={selectedProductId}
            onInputChange={(value) => {
              setText(value)
              setIsOpen(true)
            }}
            onSelectionChange={(key) => {
              setSelectedProductId(key as string)
            }}
            onOpenChange={setIsOpen}
            aria-label="Pesquisar produtos"
            className="flex-1"
          >
            {(item) => (
              <AutocompleteItem
                key={item.id}
                textValue={item.name}
                aria-label={item.name}
              >
                <div className="flex flex-col">
                  <span className="text-sm">{item.name}</span>
                  {item.sku && (
                    <span className="text-xs text-default-400">
                      SKU: {item.sku}
                    </span>
                  )}
                </div>
              </AutocompleteItem>
            )}
          </Autocomplete>

          <Button
            color="primary"
            isIconOnly
            isDisabled={!canAdd}
            onPress={handleAddProduct}
            aria-label="Adicionar produto"
          >
            <PlusIcon className="size-5" />
          </Button>
        </div>
      </div>

      {products.length > 0 && (
        <div className="flex w-full flex-col gap-2">
          <p className="text-sm font-medium">
            Produtos Vinculados ({products.length})
          </p>

          <div className="flex flex-col gap-2">
            {products.map((product, index) => (
              <div
                key={product.id}
                className="flex items-center justify-between rounded-lg border border-default-200 p-3"
              >
                <span className="text-sm font-medium">{product.name}</span>

                <Button
                  color="danger"
                  variant="light"
                  isIconOnly
                  size="sm"
                  onPress={() => handleRemoveProduct(index)}
                  aria-label={`Remover ${product.name}`}
                >
                  <TrashIcon className="size-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
