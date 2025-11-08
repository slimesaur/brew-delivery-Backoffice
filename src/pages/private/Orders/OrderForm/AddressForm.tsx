import { useState, useCallback, useEffect } from 'react'
import { Button } from '@heroui/react'
import { ArrowPathIcon, MapIcon } from '@heroicons/react/16/solid'

import { Input } from 'components'
import { fetchPostalCode, geocodeAddress } from 'utils'
import { useDebounce } from 'hooks'

import { AddressMap } from './AddressMap'

interface AddressFormProps {
  values: {
    delivery_address: string
    delivery_number: string
    delivery_neighborhood: string
    delivery_city: string
    delivery_state: string
    delivery_postal_code: string
    latitude?: number
    longitude?: number
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onChange: any
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setValue: any
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  errors?: any
  onCoordinatesChange?: (lat: number, lng: number) => void
  isRequired?: boolean
}

export function AddressForm({
  values,
  onChange,
  setValue,
  onCoordinatesChange,
  isRequired = true
}: AddressFormProps) {
  const [showMap, setShowMap] = useState(false)
  const [isLoadingPostalCode, setIsLoadingPostalCode] = useState(false)
  const [isGeocoding, setIsGeocoding] = useState(false)

  // Debounce address changes for geocoding
  const debouncedAddress = useDebounce(
    JSON.stringify({
      address: values.delivery_address,
      number: values.delivery_number,
      neighborhood: values.delivery_neighborhood,
      city: values.delivery_city,
      state: values.delivery_state,
      postal_code: values.delivery_postal_code
    }),
    1500
  )

  // Debounce postal code for auto-fetch
  const debouncedPostalCode = useDebounce(values.delivery_postal_code, 500)

  const loadPostalCode = useCallback(async () => {
    if (!values.delivery_postal_code) return

    setIsLoadingPostalCode(true)
    try {
      const result = await fetchPostalCode(values.delivery_postal_code)

      if (result) {
        setValue('delivery_address', result.address)
        setValue('delivery_neighborhood', result.neighborhood)
        setValue('delivery_city', result.city)
        setValue('delivery_state', result.state)
      }
    } finally {
      setIsLoadingPostalCode(false)
    }
  }, [values.delivery_postal_code, setValue])

  const geocodeCurrentAddress = useCallback(async () => {
    if (
      !values.delivery_address ||
      !values.delivery_city ||
      !values.delivery_state
    ) {
      return
    }

    setIsGeocoding(true)
    try {
      const result = await geocodeAddress({
        address: values.delivery_address,
        number: values.delivery_number,
        neighborhood: values.delivery_neighborhood,
        city: values.delivery_city,
        state: values.delivery_state,
        postal_code: values.delivery_postal_code
      })

      if (result) {
        setValue('latitude', result.latitude, true)
        setValue('longitude', result.longitude, true)
        onCoordinatesChange?.(result.latitude, result.longitude)
      }
    } finally {
      setIsGeocoding(false)
    }
  }, [values, setValue, onCoordinatesChange])

  // Auto-geocode when address changes
  useEffect(() => {
    if (debouncedAddress) {
      geocodeCurrentAddress()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedAddress])

  // Auto-fetch postal code when valid
  useEffect(() => {
    const cleanPostalCode = debouncedPostalCode?.replace(/\D/g, '')

    if (cleanPostalCode && cleanPostalCode.length === 8) {
      loadPostalCode()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedPostalCode])

  const handleMapLocationChange = useCallback(
    (lat: number, lng: number) => {
      setValue('latitude', lat, true)
      setValue('longitude', lng, true)
      onCoordinatesChange?.(lat, lng)
    },
    [setValue, onCoordinatesChange]
  )

  const hasValidCoordinates =
    values.latitude !== undefined &&
    values.longitude !== undefined &&
    values.latitude !== 0 &&
    values.longitude !== 0

  return (
    <div className="flex flex-col gap-3">
      {/* Postal Code and Number */}
      <div className="flex w-full gap-2">
        <Input
          isRequired={isRequired}
          name="delivery_postal_code"
          label="CEP"
          value={values.delivery_postal_code}
          onChange={onChange('delivery_postal_code')}
          className="flex-1"
        />
        <Button
          isIconOnly
          onPress={loadPostalCode}
          variant="flat"
          aria-label="Carregar CEP"
          className="mt-1"
          isLoading={isLoadingPostalCode}
          isDisabled={!values.delivery_postal_code}
        >
          {!isLoadingPostalCode && <ArrowPathIcon className="size-4" />}
        </Button>
        <Input
          isRequired={isRequired}
          name="delivery_number"
          label="Número"
          value={values.delivery_number}
          onChange={onChange('delivery_number')}
          className="flex-1"
        />
      </div>

      {/* Address */}
      <Input
        isRequired={isRequired}
        name="delivery_address"
        label="Endereço"
        value={values.delivery_address}
        onChange={onChange('delivery_address')}
      />

      {/* Neighborhood, City and State */}
      <div className="flex w-full flex-row gap-3">
        <Input
          isRequired={isRequired}
          name="delivery_neighborhood"
          label="Bairro"
          value={values.delivery_neighborhood}
          onChange={onChange('delivery_neighborhood')}
          className="flex-1"
        />

        <Input
          isRequired={isRequired}
          name="delivery_city"
          label="Cidade"
          value={values.delivery_city}
          onChange={onChange('delivery_city')}
          className="flex-1"
        />

        <Input
          isRequired={isRequired}
          name="delivery_state"
          label="Estado"
          value={values.delivery_state}
          onChange={onChange('delivery_state')}
          className="flex-1"
        />
      </div>

      {/* Coordinates and Map Toggle */}
      <div className="flex items-center gap-2">
        <div className="flex-1 text-small text-default-500">
          {isGeocoding && 'Buscando coordenadas...'}
          {!isGeocoding && hasValidCoordinates && (
            <span>
              Coordenadas: {values.latitude?.toFixed(6)},{' '}
              {values.longitude?.toFixed(6)}
            </span>
          )}
          {!isGeocoding &&
            !hasValidCoordinates &&
            values.delivery_address &&
            'Preencha o endereço completo para obter coordenadas'}
        </div>
        {hasValidCoordinates && (
          <Button
            size="sm"
            variant="flat"
            onPress={() => setShowMap(!showMap)}
            startContent={<MapIcon className="size-4" />}
          >
            {showMap ? 'Ocultar Mapa' : 'Ver no Mapa'}
          </Button>
        )}
      </div>

      {/* Map */}
      {showMap && hasValidCoordinates && (
        <div className="mt-2">
          <AddressMap
            latitude={values.latitude!}
            longitude={values.longitude!}
            onLocationChange={handleMapLocationChange}
          />
          <p className="mt-2 text-small text-default-400">
            Arraste o marcador para ajustar a localização precisa
          </p>
        </div>
      )}
    </div>
  )
}
