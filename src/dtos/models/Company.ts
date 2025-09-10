export interface Company {
  id: string
  short_name: string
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
  tax: number
  is_open?: boolean
  created_at: Date
  updated_at: Date
  deleted_at?: Date | null
}
