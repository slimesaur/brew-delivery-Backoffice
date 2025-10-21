import { useCallback, useMemo, useState } from 'react'
import { Chip, SortDescriptor, useDisclosure } from '@heroui/react'
import { toast } from 'react-toastify'

import { Coupon, CouponTypeText } from 'dtos'

import { Table, Column, FormatRow } from 'components/Table'
import { ModalDelete } from 'components/Modal'
import { useServiceList } from 'hooks'

import { GetCoupons, ToggleCoupon } from 'services/api'

import { CouponForm } from './Coupons/CouponForm'

const columns: Column<keyof Coupon>[] = [
  { name: 'UID', uid: 'id' },
  { name: 'Código', uid: 'code' },
  { name: 'Nome', uid: 'name' },
  { name: 'Tipo', uid: 'type' },
  { name: 'Ativo', uid: 'active' },
  { name: 'Empresa', uid: 'company_name' },
  { name: 'Valor Fixo', uid: 'fixed_value' },
  { name: 'Porcentagem', uid: 'percentage_value' },
  { name: 'Usos', uid: 'total_of_used' },
  { name: 'Limite de Usos', uid: 'limit_of_uses' },
  { name: 'Expira em', uid: 'expires_at' },
  { name: 'Criado em', uid: 'created_at' },
  { name: 'Atualizado em', uid: 'updated_at' },
  { name: 'Ações', uid: 'actions' }
]

export function Coupons() {
  const {
    data,
    updateItem,
    hasMore,
    total,
    loading,
    onLoadMore,
    updateParams
  } = useServiceList({
    klass: GetCoupons,
    params: {
      sort: { code: 'asc' },
      filter: {}
    }
  })

  const [modal, setModal] = useState<'edit' | 'delete'>('edit')
  const { isOpen, onOpen, onClose, onOpenChange } = useDisclosure()

  const [item, setItem] = useState<{
    item: Coupon | undefined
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
        filter: {
          code: text,
          name: text
        }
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

  const onDelete = useCallback(async () => {
    if (!item.item) return

    const id = toast.loading('Atualizando cupom...')

    const service = new ToggleCoupon({
      coupon_id: item.item.id
    })

    const result = await service.execute()

    toast.dismiss(id)

    if (result.isRight()) {
      updateItem(result.value, item.next - 1)
      toast.success('Cupom atualizado com sucesso!')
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
      return (item: Coupon) => {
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
    (coupon?: Coupon) => {
      if (coupon) {
        updateItem(coupon, item.item ? item.next - 1 : -1)
      }
      onClose()
    },
    [item.item, item.next, onClose, updateItem]
  )

  const format = useMemo<FormatRow<Coupon>>(() => {
    return {
      company_name: (value) => (value ? value : 'Global'),
      type: (value) => CouponTypeText[value] || value,
      active: (value) => (
        <Chip
          className="capitalize"
          color={value ? 'success' : 'danger'}
          size="sm"
          variant="flat"
        >
          {value ? 'Ativo' : 'Inativo'}
        </Chip>
      ),
      fixed_value: (value) => {
        if (!value || value === 0) return '-'

        return new Intl.NumberFormat('pt-BR', {
          style: 'currency',
          currency: 'BRL'
        }).format(value)
      },
      percentage_value: (value) => {
        if (!value || value === 0) return '-'

        return `${value}%`
      },
      total_of_used: (value, model) => {
        return `${value || 0}${
          model.limit_of_uses ? ` / ${model.limit_of_uses}` : ''
        }`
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
          name={item.item?.name || 'Cupom'}
        />
      )}

      {isOpen && modal === 'edit' && (
        <CouponForm
          isOpen
          coupon={item.item}
          onOpenChange={onOpenChange}
          onClose={onSubmit}
          hasNext={hasNext}
          hasPrevious={hasPrevious}
          onNext={onNext}
          onPrevious={onPrevious}
        />
      )}
      <Table
        items={data.map((d) => ({
          ...d,
          deleted_at: d.active ? undefined : new Date()
        }))}
        columns={columns}
        initialColumns={[
          'code',
          'name',
          'type',
          'active',
          'company_name',
          'fixed_value',
          'percentage_value',
          'total_of_used',
          'expires_at',
          'updated_at',
          'actions'
        ]}
        format={format}
        initialSort={{ column: 'code', direction: 'ascending' }}
        onLoadMore={onLoadMore}
        hasMore={hasMore}
        total={total}
        onSortChange={onSortChange}
        onSearchChange={onSearchChange}
        onToggleActive={onToggleActive}
        searchPlaceholder="Pesquise pelo código ou nome"
        ariaLabel="Listagem de cupons"
        emptyContent="Cupom não localizado"
        isLoading={loading}
        onNew={handleNew}
        onDelete={onHandle('delete')}
        onEdit={onHandle('edit')}
      />
    </>
  )
}
