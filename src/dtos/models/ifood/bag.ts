interface Money {
  currency: string
  value: number
}

interface Fee {
  amount?: Money
  uniqueId?: string
  type?: string
}

interface Fees {
  audience?: string
  values?: Fee[]
  prices?: Money
}

interface Localizer {
  code: string
  phone: string
}

interface Sponsorship {
  liability: string
  amount: Money
}

interface Benefit {
  targetId?: string
  target: string
  benefitIdentifier?: string
  preAuthorizationToken?: string
  transactionIdentifier?: string
  authorizerId?: string
  sponsorships: Sponsorship[]
}

export interface IFoodBagMetadata {
  type: 'GROCERY'
  deliveryType: 'DELIVERY' | 'TAKEOUT'
  deliveryBy: 'IFOOD' | 'MERCHANT'
  isScheduled: boolean
  clientId: string
  additionalFees: number
  fees: Array<Fees>
  displayId: string
  localizer?: Localizer
  orderTiming: 'IMMEDIATE' | 'SCHEDULED'
  startDate: string
  benefits: Benefit[]
  pickupCode?: string
}
