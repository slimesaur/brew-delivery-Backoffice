import { useState } from 'react'
import { Button, Autocomplete, AutocompleteItem } from '@heroui/react'
import { useInfiniteScroll } from '@heroui/use-infinite-scroll'
import { PlusIcon, TrashIcon } from '@heroicons/react/24/solid'

import { GetCoupons } from 'services/api'
import { Amount } from 'utils'
import { useDebounce, useEffectIgnoreFirst, useServiceList } from 'hooks'

type CouponTypeEnum =
  | 'FREE_SHIPPING'
  | 'PERCENTAGE'
  | 'FIXED_AMOUNT'
  | 'PERCENT_SHIPPING'
  | 'FIXED_SHIPPING'

interface CouponLine {
  coupon_id: string
  code: string
  name: string
  type: CouponTypeEnum
  total?: number
}

interface Props {
  companyId?: string
  coupons: CouponLine[]
  onChange: (coupons: CouponLine[]) => void
}

export function CouponsList({ companyId, coupons, onChange }: Props) {
  const [isOpen, setIsOpen] = useState(false)
  const [text, setText] = useState('')
  const [selectedCouponId, setSelectedCouponId] = useState<string>('')

  const {
    data: availableCoupons,
    hasMore,
    loading,
    onLoadMore,
    updateParams
  } = useServiceList({
    klass: GetCoupons,
    params: {
      filter: {
        active: true,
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
        code: textDebounce,
        active: true,
        company_id: companyId
      }
    }))
  }, [textDebounce])

  const handleAddCoupon = () => {
    const coupon = availableCoupons.find((c) => c.id === selectedCouponId)

    if (!coupon) return

    // Prevenir duplicatas
    if (coupons.some((c) => c.coupon_id === coupon.id)) {
      return
    }

    // Mapear tipo do DTO para o tipo do schema
    const typeMap: Record<string, CouponTypeEnum> = {
      FIXED: 'FIXED_AMOUNT',
      PERCENTAGE: 'PERCENTAGE',
      FREE_SHIPPING: 'FREE_SHIPPING',
      PERCENT_SHIPPING: 'PERCENT_SHIPPING',
      FIXED_SHIPPING: 'FIXED_SHIPPING'
    }

    const newCoupon: CouponLine = {
      coupon_id: coupon.id,
      code: coupon.code,
      name: coupon.name,
      type: typeMap[coupon.type] || coupon.type
    }

    onChange([...coupons, newCoupon])
    setSelectedCouponId('')
  }

  const handleRemoveCoupon = (index: number) => {
    const newCoupons = coupons.filter((_, i) => i !== index)
    onChange(newCoupons)
  }

  const getCouponTypeLabel = (type: CouponTypeEnum): string => {
    const labels: Record<CouponTypeEnum, string> = {
      FREE_SHIPPING: 'Frete Grátis',
      PERCENTAGE: 'Percentual',
      FIXED_AMOUNT: 'Valor Fixo',
      PERCENT_SHIPPING: 'Desconto % no Frete',
      FIXED_SHIPPING: 'Desconto Fixo no Frete'
    }

    return labels[type] || type
  }

  const getCouponDisplayValue = (coupon: CouponLine): string => {
    const availableCoupon = availableCoupons.find(
      (c) => c.id === coupon.coupon_id
    )

    if (!availableCoupon) {
      return getCouponTypeLabel(coupon.type)
    }

    if (coupon.type === 'PERCENTAGE' && availableCoupon.percentage_value) {
      return `${getCouponTypeLabel(coupon.type)} ${
        availableCoupon.percentage_value
      }%`
    }

    if (coupon.type === 'FIXED_AMOUNT' && availableCoupon.fixed_value) {
      return `${getCouponTypeLabel(coupon.type)} ${
        new Amount({ amount: availableCoupon.fixed_value }).formatted
      }`
    }

    return getCouponTypeLabel(coupon.type)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 rounded-lg border p-4">
        <p className="font-semibold">Adicionar Cupom</p>

        <Autocomplete
          scrollRef={scrollerRef}
          items={availableCoupons}
          isLoading={loading}
          label="Cupom"
          placeholder="Digite o código ou nome do cupom"
          onOpenChange={setIsOpen}
          onInputChange={setText}
          selectedKey={selectedCouponId}
          onSelectionChange={(key) => setSelectedCouponId(key as string)}
        >
          {(item) => (
            <AutocompleteItem
              key={item.id}
              textValue={`${item.code} - ${item.name}`}
              aria-label={item.code}
            >
              <div className="flex flex-col">
                <span className="font-semibold">{item.code}</span>
                <span className="text-small text-default-500">
                  {item.name}
                  {item.is_percentage && ` - ${item.percentage_value}%`}
                  {item.is_fixed &&
                    ` - ${new Amount({ amount: item.fixed_value }).formatted}`}
                </span>
              </div>
            </AutocompleteItem>
          )}
        </Autocomplete>

        <Button
          color="primary"
          startContent={<PlusIcon className="size-4" />}
          onPress={handleAddCoupon}
          isDisabled={!selectedCouponId}
        >
          Adicionar Cupom
        </Button>
      </div>

      {coupons.length > 0 && (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <p className="font-semibold">Cupons Aplicados</p>
            <p className="text-small text-default-500">
              {coupons.length} cupom(ns)
            </p>
          </div>

          <div className="flex flex-col gap-2">
            {coupons.map((coupon, index) => (
              <div
                key={index}
                className="flex items-center justify-between rounded-lg border p-3"
              >
                <div className="flex-1">
                  <p className="font-semibold">{coupon.code}</p>
                  <p className="text-small text-default-500">{coupon.name}</p>
                  <p className="text-small">
                    {getCouponDisplayValue(coupon)}
                    {coupon.total !== undefined &&
                      ` | Desconto: ${
                        new Amount({ amount: coupon.total }).formatted
                      }`}
                  </p>
                </div>

                <Button
                  size="sm"
                  color="danger"
                  variant="light"
                  isIconOnly
                  onPress={() => handleRemoveCoupon(index)}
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
