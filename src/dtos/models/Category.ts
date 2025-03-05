export interface Category {
  id: string
  name: string
  created_at: Date
  description?: string
  sequence: number
  updated_at: Date
  deleted_at: Date
  parent_id?: string | null
  image_id?: string
  selected_image_id?: string
}
