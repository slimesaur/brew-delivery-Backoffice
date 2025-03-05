import { ProductTemplate } from './ProductTemplate'

export interface ProductProduct extends ProductTemplate {
  price: number
  active: boolean
  company_id: string
  product_template_id: string
}
