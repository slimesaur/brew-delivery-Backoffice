export interface Category {
  id: string
  name: string
  created_at: Date
  description?: string
  sequence?: number
  updatedAt?: Date
  deletedAt?: Date
  parentId?: string
  imageId?: string
  selectedImageId?: string
}
