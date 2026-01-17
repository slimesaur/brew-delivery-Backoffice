import { z } from 'zod'

export type DayOfWeek = 'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat'

export interface TimeSlot {
  startHour: number
  startMin: number
  endHour: number
  endMin: number
}

export type DaySchedule = TimeSlot[] | null

export interface OperatingHours {
  daysOfWeek: {
    sun?: DaySchedule
    mon?: DaySchedule
    tue?: DaySchedule
    wed?: DaySchedule
    thu?: DaySchedule
    fri?: DaySchedule
    sat?: DaySchedule
  }
  custom?: Record<string, DaySchedule>
}

export type CompanyPaymentMethod =
  | 'PIX'
  | 'CREDIT_CARD'
  | 'DEBIT_CARD'
  | 'CASH'
  | 'VOUCHER'

export interface PaymentMethodConfig {
  enabled: boolean
  minValue?: number
  maxValue?: number
}

export interface PaymentSettings {
  methods: Partial<Record<CompanyPaymentMethod, PaymentMethodConfig>>
  defaultMethod?: CompanyPaymentMethod
}

export const timeSlotSchema = z.object({
  startHour: z.number().min(0).max(23),
  startMin: z.number().min(0).max(59),
  endHour: z.number().min(0).max(23),
  endMin: z.number().min(0).max(59)
})

export const dayScheduleSchema = z.array(timeSlotSchema).nullable()

export const operatingHoursSchema = z.object({
  daysOfWeek: z.object({
    sun: dayScheduleSchema.optional(),
    mon: dayScheduleSchema.optional(),
    tue: dayScheduleSchema.optional(),
    wed: dayScheduleSchema.optional(),
    thu: dayScheduleSchema.optional(),
    fri: dayScheduleSchema.optional(),
    sat: dayScheduleSchema.optional()
  }),
  custom: z.record(z.string(), dayScheduleSchema).optional()
})

export const paymentMethodConfigSchema = z.object({
  enabled: z.boolean(),
  minValue: z.number().optional(),
  maxValue: z.number().optional()
})

export const paymentSettingsSchema = z.object({
  methods: z.record(
    z.enum(['PIX', 'CREDIT_CARD', 'DEBIT_CARD', 'CASH', 'VOUCHER']),
    paymentMethodConfigSchema
  ),
  defaultMethod: z
    .enum(['PIX', 'CREDIT_CARD', 'DEBIT_CARD', 'CASH', 'VOUCHER'])
    .optional()
})

export const DAY_LABELS: Record<DayOfWeek, string> = {
  sun: 'Domingo',
  mon: 'Segunda',
  tue: 'Terça',
  wed: 'Quarta',
  thu: 'Quinta',
  fri: 'Sexta',
  sat: 'Sábado'
}

export const PAYMENT_METHOD_LABELS: Record<CompanyPaymentMethod, string> = {
  PIX: 'PIX',
  CREDIT_CARD: 'Cartão de Crédito',
  DEBIT_CARD: 'Cartão de Débito',
  CASH: 'Dinheiro',
  VOUCHER: 'Vale Refeição'
}

export const DAYS_OF_WEEK: DayOfWeek[] = [
  'sun',
  'mon',
  'tue',
  'wed',
  'thu',
  'fri',
  'sat'
]

export const PAYMENT_METHODS: CompanyPaymentMethod[] = [
  'PIX',
  'CREDIT_CARD',
  'DEBIT_CARD',
  'CASH',
  'VOUCHER'
]
