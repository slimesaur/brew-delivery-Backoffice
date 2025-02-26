export interface ProductTemplate {
  id: string
  name: string
  sku?: string | null
  description?: string | null
  sequence?: number | null
  attachment_id?: string
  category_id?: string
  subCategory_id?: string
  standard_price: number
  metadata: Record<string, any>
  created_at: Date
  updated_at?: Date
  deleted_at?: Date | null
}
