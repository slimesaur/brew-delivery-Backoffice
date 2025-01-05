import { Amount } from 'utils/amount'

export interface Company {
  id: string
  name: string
  cnpj: string
  phone: string
  email: string
  address: string
  address_number: string
  neighborhood: string
  city: string
  state: string
  country: string
  postal_code: string
  latitude: number
  longitude: number
  tax: Amount
  is_open?: boolean
  created_at: Date
  updated_at?: Date | null
  deleted_at?: Date | null
  foody_token?: string
  foody_webhook?: string
  ifood_id?: string
  ifood_use_delivery?: boolean
}
