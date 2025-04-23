import type { PaymentMethod } from './enums'

interface ICash {
  changeFor: number
}

interface ICard {
  brand: string
}

interface IPaymentMethod {
  wallet?: {
    name: string
  }
  method: PaymentMethod
  prepaid: boolean
  currency: string
  type: 'ONLINE' | 'OFFLINE'
  value: number
  cash?: ICash
  card?: ICard
}

interface IPayments {
  methods: IPaymentMethod[]
  pending: number
  prepaid: number
}

interface IScale {
  minQuantity: number
  price: number
}

interface IScalePrices {
  defaultPrice: number
  scales: IScale[]
}

interface IOption {
  unitPrice: number
  unit: string
  ean?: string
  quantity: number
  externalCode?: string // OK
  price: number
  name: string
  index: number
  id: string
  addition: number
}

interface IItem {
  unitPrice: number
  quantity: number
  externalCode?: string // referencia interna
  totalPrice: number
  index: number
  unit: string
  ean?: string
  price: number
  scalePrices?: IScalePrices
  observations?: string
  imageUrl?: string
  name: string
  options?: IOption[]
  id: string
  optionsPrice: number
}

interface ICoordinates {
  latitude: number
  longitude: number
}

interface IDeliveryAddress {
  reference?: string
  country: string
  streetName: string
  formattedAddress: string
  streetNumber: string
  city: string
  postalCode: string
  coordinates: ICoordinates
  neighborhood?: string
  state: string
  complement?: string
}

export type { IDeliveryAddress, IPayments, IItem, IOption }
