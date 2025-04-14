interface Liability {
  name?: string
  percentage?: number
}

interface Fee {
  type: string
  value: number
  description: string
  fullDescription: string
  liabilities?: Liability[]
}

interface Sponsorship {
  name: string
  value: number
  description: string
}

interface Campaign {
  id?: string
  name?: string
}

interface Benefit {
  targetId?: string
  sponsorshipValues: Sponsorship[]
  value: number
  target: 'CART' | 'DELIVERY_FEE' | 'ITEM' | 'PROGRESSIVE_DISCOUNT_ITEM'
  campaign?: Campaign
}

export interface IFoodDetailMetadata {
  type: 'FOOD' | 'FOOD_SELF_SERVICE' | 'ANOTAI'
  deliveryType: 'DELIVERY' | 'TAKEOUT' | 'DINE_IN'
  deliveryBy: 'IFOOD' | 'MERCHANT'
  isScheduled: boolean
  clientId: string
  additionalFees: number
  fees: Array<Fee>
  displayId: string
  localizer?: string
  orderTiming: 'IMMEDIATE' | 'SCHEDULED'
  startDate: string
  benefits: Benefit[]
  pickupCode?: string
}
