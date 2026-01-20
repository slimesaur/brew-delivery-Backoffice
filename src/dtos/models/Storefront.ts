import { z } from 'zod'

export interface StorefrontTheme {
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

export interface Storefront {
  id: string
  company_id?: string | null
  slug: string
  domain?: string | null
  multiStoreEnabled?: boolean
  theme?: StorefrontTheme
  logo_url?: string | null
  small_logo_url?: string | null
  favicon_url?: string | null
  created_at: Date
  updated_at: Date
}

export const storefrontThemeSchema = z.object({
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

export const storefrontSchema = z.object({
  id: z.string(),
  company_id: z.string().nullable().optional(),
  slug: z.string(),
  domain: z.string().nullable().optional(),
  multiStoreEnabled: z.boolean().optional(),
  theme: storefrontThemeSchema.optional(),
  logo_url: z.string().nullable().optional(),
  small_logo_url: z.string().nullable().optional(),
  favicon_url: z.string().nullable().optional(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
})

export type StorefrontThemeSchema = z.infer<typeof storefrontThemeSchema>
