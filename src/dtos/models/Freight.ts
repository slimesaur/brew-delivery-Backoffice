export interface Freight {
  id: string
  company_id?: string | null
  company_name?: string
  base_value: number
  per_km_value: number
  max_distance: number
  other_values: Record<string, number>
  created_at: Date
  updated_at: Date
}
