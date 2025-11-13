export interface ProductTemplate {
  id: string
  name: string
  sku?: string
  ean?: string
  description?: string
  sequence?: number
  attachment_url?: string
  category_id?: string
  subCategory_id?: string
  standard_price: number
  metadata: Record<string, any>
  created_at: Date
  updated_at?: Date
  deleted_at?: Date | null
}
