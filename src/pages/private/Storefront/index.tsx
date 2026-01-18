import { useCallback, useEffect, useState } from 'react'
import { Spinner } from '@heroui/react'
import { toast } from 'react-toastify'

import { Storefront } from 'dtos'
import { GetDefaultStorefront } from 'services/api'

import { StorefrontSettingsForm } from '../Stores/StoreView/components/StorefrontSettingsForm'
import { ResourceNotFoundError } from 'errors/apis'

export function DefaultStorefront() {
  const [storefront, setStorefront] = useState<Storefront | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchStorefront = useCallback(async () => {
    setLoading(true)

    const service = new GetDefaultStorefront({})
    const result = await service.execute()

    if (result.isRight()) {
      setStorefront(result.value)
    } else {
      if (!(result.value instanceof ResourceNotFoundError)) {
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
    }

    setLoading(false)
  }, [])

  useEffect(() => {
    void fetchStorefront()
  }, [fetchStorefront])

  const handleStorefrontUpdate = useCallback(
    (updatedStorefront: Storefront) => {
      setStorefront(updatedStorefront)
    },
    []
  )

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center p-6">
        <Spinner size="lg" />
        <p className="ml-4 text-default-500">
          Carregando configurações do app...
        </p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-screen-lg p-6">
      <h1 className="mb-6 text-xl font-bold">Configurações do App</h1>
      <StorefrontSettingsForm
        storefront={storefront}
        onUpdate={handleStorefrontUpdate}
      />
    </div>
  )
}

export { DefaultStorefront as Storefront }
