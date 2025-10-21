import { useState } from 'react'
import { Button, Autocomplete, AutocompleteItem } from '@heroui/react'
import { useInfiniteScroll } from '@heroui/use-infinite-scroll'
import { PlusIcon, TrashIcon } from '@heroicons/react/24/solid'

import { GetCategories } from 'services/api'
import { useDebounce, useEffectIgnoreFirst, useServiceList } from 'hooks'

interface CategoryItem {
  id: string
  name: string
}

interface Props {
  categories: CategoryItem[]
  onChange: (categories: CategoryItem[]) => void
  isRequired?: boolean
}

export function CategoriesList({ categories, onChange, isRequired }: Props) {
  const [isOpen, setIsOpen] = useState(false)
  const [text, setText] = useState('')
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('')

  const {
    data: availableCategories,
    hasMore,
    loading,
    onLoadMore,
    updateParams
  } = useServiceList({
    klass: GetCategories,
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
        desactive: false
      }
    }))
  }, [textDebounce, updateParams])

  const handleAddCategory = () => {
    const category = availableCategories.find(
      (c) => c.id === selectedCategoryId
    )

    if (!category) return

    // Verifica se a categoria já está na lista
    if (categories.some((c) => c.id === category.id)) {
      return
    }

    const newCategory: CategoryItem = {
      id: category.id,
      name: category.name
    }

    onChange([...categories, newCategory])

    setSelectedCategoryId('')
    setText('')
  }

  const handleRemoveCategory = (index: number) => {
    const newCategories = categories.filter((_, i) => i !== index)
    onChange(newCategories)
  }

  const canAdd = selectedCategoryId !== ''

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex w-full flex-col gap-4 rounded-lg border border-default-200 p-4">
        <p className="text-sm font-medium">
          Adicionar Categoria{' '}
          {isRequired && <span className="text-danger">*</span>}
        </p>

        <div className="flex w-full flex-row gap-2">
          <Autocomplete
            name="category_search"
            label="Buscar categoria"
            placeholder="Digite o nome da categoria"
            scrollRef={scrollerRef}
            items={availableCategories}
            isLoading={loading}
            selectedKey={selectedCategoryId}
            onInputChange={(value) => {
              setText(value)
              setIsOpen(true)
            }}
            onSelectionChange={(key) => {
              setSelectedCategoryId(key as string)
            }}
            onOpenChange={setIsOpen}
            aria-label="Pesquisar categorias"
            className="flex-1"
          >
            {(item) => (
              <AutocompleteItem
                key={item.id}
                textValue={item.name}
                aria-label={item.name}
              >
                {item.name}
              </AutocompleteItem>
            )}
          </Autocomplete>

          <Button
            color="primary"
            isIconOnly
            isDisabled={!canAdd}
            onPress={handleAddCategory}
            aria-label="Adicionar categoria"
          >
            <PlusIcon className="size-5" />
          </Button>
        </div>
      </div>

      {categories.length > 0 && (
        <div className="flex w-full flex-col gap-2">
          <p className="text-sm font-medium">
            Categorias Vinculadas ({categories.length})
          </p>

          <div className="flex flex-col gap-2">
            {categories.map((category, index) => (
              <div
                key={category.id}
                className="flex items-center justify-between rounded-lg border border-default-200 p-3"
              >
                <span className="text-sm font-medium">{category.name}</span>

                <Button
                  color="danger"
                  variant="light"
                  isIconOnly
                  size="sm"
                  onPress={() => handleRemoveCategory(index)}
                  aria-label={`Remover ${category.name}`}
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
