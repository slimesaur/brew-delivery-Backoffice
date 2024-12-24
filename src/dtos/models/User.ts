export interface User {
  id: string
  name: string
  email: string
  document: string
  phone: string
  is_admin: boolean
  is_employee: boolean
  created_at: string
  company_id?: string
  is_blocked: boolean
}
