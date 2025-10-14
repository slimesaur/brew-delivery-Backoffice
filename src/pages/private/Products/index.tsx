import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Avatar,
  Chip,
  SortDescriptor,
  Tooltip,
  useDisclosure
} from '@heroui/react'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'

import {
  PencilSquareIcon,
  EyeIcon,
  EyeSlashIcon
} from '@heroicons/react/24/solid'

import { ProductProduct } from 'dtos'

import { Table, Column, FormatRow } from 'components/Table'
import { ModalDelete } from 'components/Modal'
import { useServiceList } from 'hooks'

import {
  CreateProductProduct,
  GetProductProducts,
  ToggleProductProduct
} from 'services/api'

import { Amount, generateImageUrl } from 'utils'

import { ProductProductForm } from './ProductProductForm'
import { Categories } from './Category'
import { useAuth } from 'context/auth'

const columns: Column<keyof ProductProduct>[] = [
  { name: 'sequencia', uid: 'sequence' },
  { name: 'UID', uid: 'id' },
  { name: 'imagem', uid: 'attachment_url' },
  { name: 'nome', uid: 'name' },
  { name: 'descrição', uid: 'description' },
  { name: 'sku', uid: 'sku' },
  { name: 'preço sugerido', uid: 'standard_price' },
  { name: 'preço de venda', uid: 'price' },
  { name: 'status', uid: 'active' },
  { name: 'criado em', uid: 'created_at' },
  { name: 'atualizado em', uid: 'updated_at' },
  { name: 'ações', uid: 'actions' }
]

export function Products() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const {
    data,
    updateItem,
    hasMore,
    total,
    loading,
    onLoadMore,
    updateParams
  } = useServiceList({
    klass: GetProductProducts,
    params: {
      sort: { sequence: 'asc' }
    }
  })

  const [modal, setModal] = useState<'edit' | 'delete'>('edit')
  const { isOpen, onOpen, onClose, onOpenChange } = useDisclosure()

  const [item, setItem] = useState<{
    item: ProductProduct | undefined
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
        filter: { active: 'true', name: text, sku: text }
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

    let result

    if (item.item.id === item.item.product_template_id) {
      const service = new CreateProductProduct({
        price: 0,
        product_template_id: item.item.id,
        active: true
      })

      result = await service.execute()
    } else {
      const service = new ToggleProductProduct({
        product_product_id: item.item.id
      })

      result = await service.execute()
    }

    toast.dismiss(id)

    if (result.isRight()) {
      updateItem({ ...item.item, active: !item.item.active }, item.next - 1)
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
      return (item: ProductProduct) => {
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

  const onSubmit = useCallback(
    (productProduct?: ProductProduct) => {
      if (productProduct && item.item) {
        const parsed = { ...(item.item || {}) }

        parsed.active = productProduct?.active
        parsed.price = productProduct?.price

        updateItem(parsed, item.next - 1)
      }
      onClose()
    },
    [item.item, item.next, onClose, updateItem]
  )

  const format = useMemo<FormatRow<ProductProduct>>(() => {
    return {
      active: (value) => (
        <Chip
          className="capitalize"
          color={value ? 'success' : 'danger'}
          size="sm"
          variant="flat"
        >
          {value ? 'Ativo' : 'Inativado'}
        </Chip>
      ),
      price: (_, model) =>
        new Amount({ amount: model.price ? model.price : model.standard_price })
          .formatted,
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
        ),
      actions: (_, data) => (
        <div className="relative flex items-center justify-center gap-2">
          <button onClick={() => onHandle('edit')(data)}>
            <Tooltip content="Editar" color="warning">
              <span className="size-4 cursor-pointer text-lg text-warning-400 active:opacity-50">
                <PencilSquareIcon className="size-4" />
              </span>
            </Tooltip>
          </button>
          <button onClick={() => onHandle('delete')(data)}>
            {data.active ? (
              <Tooltip content="Desativar" color="danger">
                <span className="size-4 cursor-pointer text-lg text-danger active:opacity-50">
                  <EyeSlashIcon className="size-4" />
                </span>
              </Tooltip>
            ) : (
              <Tooltip content="Ativar" color="success">
                <span className="size-4 cursor-pointer text-lg text-success active:opacity-50">
                  <EyeIcon className="size-4" />
                </span>
              </Tooltip>
            )}
          </button>
        </div>
      )
    }
  }, [onHandle])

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

  useEffect(() => {
    if (!user?.company_id) {
      navigate('/perfil')
      toast.error(
        'Necessário estar vinculado a uma loja para acessar essa tela!'
      )
    }
  }, [navigate, user?.company_id])

  return (
    <>
      {isOpen && modal === 'delete' && (
        <ModalDelete
          isOpen
          onConfirm={onDelete}
          onOpenChange={onOpenChange}
          onClose={onClose}
          status={item.item?.active ? 'inactive' : 'active'}
          name={item.item?.name || 'Global'}
        />
      )}

      {isOpen && modal === 'edit' && item.item && (
        <ProductProductForm
          isOpen
          productProduct={item.item}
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
          items={data.map((d) => ({ ...d, deleted_at: !d.active }))}
          columns={columns}
          initialColumns={[
            'name',
            'attachment_url',
            'standard_price',
            'price',
            'active',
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
          onDelete={onHandle('delete')}
          onEdit={onHandle('edit')}
        />
      </div>
    </>
  )
}
