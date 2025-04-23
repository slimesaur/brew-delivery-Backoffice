import { ProductTemplate } from './ProductTemplate'

export interface ProductProduct extends Omit<ProductTemplate, 'deleted_at'> {
  price: number
  active: boolean
  company_id: string
  product_template_id: string
}
