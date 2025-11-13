import { useCallback, useMemo, useState } from 'react'
import { Avatar, Chip, SortDescriptor, useDisclosure } from '@heroui/react'
import { toast } from 'react-toastify'

import { ProductTemplate } from 'dtos'

import { Table, Column, FormatRow } from 'components/Table'
import { ModalDelete } from 'components/Modal'
import { useServiceList } from 'hooks'

import { GetProductTemplates, ToggleProductTemplate } from 'services/api'

import { ProductTemplateForm } from './ProductTemplateForm'
import { Categories } from './Category'
import { Amount, generateImageUrl } from 'utils'

const columns: Column<keyof ProductTemplate>[] = [
  { name: 'sequencia', uid: 'sequence' },
  { name: 'UID', uid: 'id' },
  { name: 'imagem', uid: 'attachment_url' },
  { name: 'nome', uid: 'name' },
  { name: 'descrição', uid: 'description' },
  { name: 'sku', uid: 'sku' },
  { name: 'ean', uid: 'ean' },
  { name: 'preço', uid: 'standard_price' },
  { name: 'status', uid: 'deleted_at' },
  { name: 'criado em', uid: 'created_at' },
  { name: 'atualizado em', uid: 'updated_at' },
  { name: 'ações', uid: 'actions' }
]

export function Templates() {
  const {
    data,
    updateItem,
    hasMore,
    total,
    loading,
    onLoadMore,
    updateParams
  } = useServiceList({
    klass: GetProductTemplates,
    params: {
      sort: { sequence: 'asc' }
    }
  })

  const [modal, setModal] = useState<'edit' | 'delete'>('edit')
  const { isOpen, onOpen, onClose, onOpenChange } = useDisclosure()

  const [item, setItem] = useState<{
    item: ProductTemplate | undefined
    previous: number
    next: number
    total: number
  }>({
    item: undefined,
    previous: 0,
    next: 0,
    total: data.length
  })

  const onSearchChange = useCallback(
    (text?: string) => {
      updateParams((prev) => ({
        ...prev,
        filter: { name: text, sku: text }
      }))
    },
    [updateParams]
  )

  const onToggleActive = useCallback(
    (active: boolean) => {
      updateParams((prev) => ({
        ...prev,
        filter: { ...(prev.filter || {}), desactive: !active }
      }))
    },
    [updateParams]
  )

  const onSortChange = useCallback(
    (sort: SortDescriptor) => {
      updateParams((prev) => ({
        ...prev,
        sort: { [sort.column]: sort.direction }
      }))
    },
    [updateParams]
  )

  const onHandleCategory = useCallback(
    (id?: string) => {
      updateParams((prev) => ({
        ...prev,
        filter: { ...(prev?.filter || {}), category_id: id }
      }))
    },
    [updateParams]
  )

  const onDelete = useCallback(async () => {
    if (!item.item) return

    const id = toast.loading('Atualizando produto...')

    const service = new ToggleProductTemplate({
      product_template_id: item.item.id
    })

    const result = await service.execute()

    toast.dismiss(id)

    if (result.isRight()) {
      updateItem(result.value, item.next - 1)
      toast.success('Produto atualizada com sucesso!')
      onClose()
    } else if (result.isLeft()) {
      const [message, ...infos] = result.value.toFormattedToast()

      toast.error(message, {
        data: result.value,
        onClick: () => {
          navigator.clipboard.writeText(result.value.toFormattedJSON())
          toast.info('Erro copiado para a área de transferência')
        }
      })

      infos.forEach((info) => {
        toast.error(info)
      })
    }
  }, [item.item, item.next, onClose, updateItem])

  const onHandle = useCallback(
    (action: 'edit' | 'view' | 'delete') => {
      return (item: ProductTemplate) => {
        const index = data.findIndex((c) => c.id === item.id)
        setItem({
          item,
          previous: index - 1,
          next: index + 1,
          total: data.length
        })
        setModal(action === 'delete' ? 'delete' : 'edit')
        onOpen()
      }
    },
    [data, onOpen]
  )

  const handleNew = () => {
    setItem({ item: undefined, total: 0, next: 0, previous: 0 })
    onOpen()
  }

  const onSubmit = useCallback(
    (productTemplate?: ProductTemplate) => {
      if (productTemplate) {
        updateItem(productTemplate, item.item ? item.next - 1 : -1)
      }
      onClose()
    },
    [item.item, item.next, onClose, updateItem]
  )

  const format = useMemo<FormatRow<ProductTemplate>>(() => {
    return {
      deleted_at: (value) => (
        <Chip
          className="capitalize"
          color={value ? 'danger' : 'success'}
          size="sm"
          variant="flat"
        >
          {value ? 'Inativo' : 'Ativado'}
        </Chip>
      ),
      standard_price: (value) => new Amount({ amount: value }).formatted,

      attachment_url: (value) =>
        value ? (
          <Avatar
            isBordered
            radius="sm"
            className="size-20 text-large"
            src={generateImageUrl(value)}
          />
        ) : (
          ''
        )
    }
  }, [])

  const { hasNext, hasPrevious, onNext, onPrevious } = useMemo(() => {
    const hasNext = item.next < item.total
    const hasPrevious = item.previous >= 0

    const onNext = () => {
      setItem((prev) => ({
        ...prev,
        item: data[prev.next],
        next: prev.next + 1,
        previous: prev.previous + 1
      }))
    }

    const onPrevious = () => {
      setItem((prev) => ({
        ...prev,
        item: data[prev.previous],
        next: prev.next - 1,
        previous: prev.previous - 1
      }))
    }

    return { hasNext, hasPrevious, onNext, onPrevious }
  }, [item, data])

  return (
    <>
      {isOpen && modal === 'delete' && (
        <ModalDelete
          isOpen
          onConfirm={onDelete}
          onOpenChange={onOpenChange}
          onClose={onClose}
          status={item.item?.deleted_at ? 'active' : 'inactive'}
          name={item.item?.name || 'Global'}
        />
      )}

      {isOpen && modal === 'edit' && (
        <ProductTemplateForm
          isOpen
          productTemplate={item.item}
          onOpenChange={onOpenChange}
          onClose={onSubmit}
          hasNext={hasNext}
          hasPrevious={hasPrevious}
          onNext={onNext}
          onPrevious={onPrevious}
        />
      )}
      <div className="flex flex-row items-start">
        <Categories onSelected={onHandleCategory} />
        <Table
          items={data}
          columns={columns}
          initialColumns={[
            'name',
            'attachment_url',
            'sku',
            'ean',
            'standard_price',
            'deleted_at',
            'actions'
          ]}
          format={format}
          initialSort={{ column: 'sequence', direction: 'ascending' }}
          onSortChange={onSortChange}
          onToggleActive={onToggleActive}
          onLoadMore={onLoadMore}
          hasMore={hasMore}
          total={total}
          onSearchChange={onSearchChange}
          searchPlaceholder="Pesquise pelo sku e nome"
          ariaLabel="Listagem de produtos"
          emptyContent="Produto não localizada por sku e nome"
          isLoading={loading}
          onNew={handleNew}
          onDelete={onHandle('delete')}
          onEdit={onHandle('edit')}
        />
      </div>
    </>
  )
}
