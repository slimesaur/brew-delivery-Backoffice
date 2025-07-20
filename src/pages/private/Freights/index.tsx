import { useCallback, useMemo, useState } from 'react'
import { Chip, useDisclosure } from '@heroui/react'
import { toast } from 'react-toastify'

import { Freight } from 'dtos'

import { Table, Column, FormatRow } from 'components/Table'
import { ModalDelete } from 'components/Modal'
import { useServiceList } from 'hooks'

import { GetFreights, ToggleFreight } from 'services/api'

import { FreightForm } from './FreightForm'

const columns: Column<keyof Freight>[] = [
  { name: 'UID', uid: 'id' },
  { name: 'UID empresa', uid: 'company_id' },
  { name: 'empresa', uid: 'company_name' },
  { name: 'valor base', uid: 'base_value' },
  { name: 'distância máxima (km)', uid: 'max_distance' },
  { name: 'valor por km', uid: 'per_km_value' },
  { name: 'outros valores (km: preço)', uid: 'other_values' },
  { name: 'criado em', uid: 'created_at' },
  { name: 'atualizado em', uid: 'updated_at' },
  { name: 'ações', uid: 'actions' }
]

export function Freights() {
  const {
    data,
    updateItem,
    hasMore,
    total,
    loading,
    onLoadMore,
    updateParams
  } = useServiceList({
    klass: GetFreights
  })

  const [modal, setModal] = useState<'edit' | 'delete'>('edit')
  const { isOpen, onOpen, onClose, onOpenChange } = useDisclosure()

  const [item, setItem] = useState<{
    item: Freight | undefined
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
        filter: { cnpj: text, name: text }
      }))
    },
    [updateParams]
  )

  const onDelete = useCallback(async () => {
    if (!item.item) return

    const id = toast.loading('Atualizando taxa de entrega...')

    const service = new ToggleFreight({
      freight_id: item.item.id
    })

    const result = await service.execute()

    toast.dismiss(id)

    if (result.isRight()) {
      updateItem(result.value, item.next - 1)
      toast.success('Taxa de entrega atualizada com sucesso!')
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
      return (item: Freight) => {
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
    (freight?: Freight) => {
      if (freight) {
        updateItem(freight, item.item ? item.next - 1 : -1)
      }
      onClose()
    },
    [item.item, item.next, onClose, updateItem]
  )

  const format = useMemo<FormatRow<Freight>>(() => {
    return {
      company_name: (value) => (value ? value : 'Global'),
      other_values: (values) => {
        if (!values) return ''

        const parsed = Object.entries(values).map(
          ([km, value]) => `${km}: R$ ${value}`
        )

        return (
          <>
            {parsed.map((value, index) => (
              <Chip
                key={`${value}_${index}`}
                className="capitalize"
                size="sm"
                variant="flat"
                color="success"
              >
                {value}
              </Chip>
            ))}
          </>
        )
      }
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
          status="inactive"
          name={item.item?.company_name || 'Global'}
        />
      )}

      {isOpen && modal === 'edit' && (
        <FreightForm
          isOpen
          freight={item.item}
          onOpenChange={onOpenChange}
          onClose={onSubmit}
          hasNext={hasNext}
          hasPrevious={hasPrevious}
          onNext={onNext}
          onPrevious={onPrevious}
        />
      )}
      <Table
        items={data}
        columns={columns}
        initialColumns={[
          'company_name',
          'base_value',
          'max_distance',
          'per_km_value',
          'other_values',
          'updated_at',
          'actions'
        ]}
        format={format}
        initialSort={{ column: 'id', direction: 'descending' }}
        onLoadMore={onLoadMore}
        hasMore={hasMore}
        total={total}
        onSearchChange={onSearchChange}
        searchPlaceholder="Pesquise pelo nome ou cnpj"
        ariaLabel="Listagem de taxa de entregas"
        emptyContent="Taxa de entrega não localizada pelo nome ou CNPJ"
        isLoading={loading}
        onNew={handleNew}
        onDelete={onHandle('delete')}
        onEdit={onHandle('edit')}
      />
    </>
  )
}
