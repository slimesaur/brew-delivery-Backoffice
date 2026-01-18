import { z } from 'zod'

export interface MenuTheme {
  name?: string
  primaryColor?: string
  secondaryColor?: string
  backgroundColor?: string
  textColor?: string
  contactPhone?: string
  contactEmail?: string
  contactWhatsapp?: string
  description?: string
}

export interface Menu {
  id: string
  company_id: string
  multiStoreEnabled?: boolean
  theme?: MenuTheme
  logo_url?: string | null
  small_logo_url?: string | null
  favicon_url?: string | null
  created_at: Date
  updated_at: Date
}

export const menuThemeSchema = z.object({
  name: z.string().optional(),
  primaryColor: z.string().optional(),
  secondaryColor: z.string().optional(),
  backgroundColor: z.string().optional(),
  textColor: z.string().optional(),
  contactPhone: z.string().optional(),
  contactEmail: z.string().email().optional().or(z.literal('')),
  contactWhatsapp: z.string().optional(),
  description: z.string().optional()
})

export const menuSchema = z.object({
  id: z.string(),
  company_id: z.string(),
  multiStoreEnabled: z.boolean().optional(),
  theme: menuThemeSchema.optional(),
  logo_url: z.string().nullable().optional(),
  small_logo_url: z.string().nullable().optional(),
  favicon_url: z.string().nullable().optional(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
})

export type MenuThemeSchema = z.infer<typeof menuThemeSchema>
