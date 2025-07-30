export interface User {
  id: string
  name: string
  email: string
  document: string
  phone: string
  is_admin: boolean
  is_employee: boolean
  created_at: string
  updated_at: string
  company_id?: string
  company_name?: string
  is_blocked: boolean
  last_purchase_date?: Date
  total_purchases?: number
  total_orders?: number
  average_ticket?: number
}

export type Account = User
