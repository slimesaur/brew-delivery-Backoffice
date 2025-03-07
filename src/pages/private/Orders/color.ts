import { OrderStatus } from 'dtos'

export const OrderStatusColor: Record<
  OrderStatus,
  { bg: string; color: string; border: string }
> = {
  DRAFT: {
    bg: 'bg-neutral-300 dark:bg-neutral-700',
    color: 'text-neutral-800 dark:text-neutral-200',
    border: 'border-neutral-400 dark:border-neutral-600'
  },
  PENDING_PAYMENT: {
    bg: 'bg-yellow-100 dark:bg-yellow-700',
    color: 'text-yellow-700 dark:text-yellow-200',
    border: 'border-yellow-300 dark:border-yellow-500'
  },
  PROCESSING_PAYMENT: {
    bg: 'bg-yellow-200 dark:bg-yellow-800',
    color: 'text-yellow-800 dark:text-yellow-300',
    border: 'border-yellow-400 dark:border-yellow-600'
  },
  PENDING: {
    bg: 'bg-blue-100 dark:bg-blue-700',
    color: 'text-blue-700 dark:text-blue-200',
    border: 'border-blue-300 dark:border-blue-500'
  },
  APPROVED: {
    bg: 'bg-green-100 dark:bg-green-700',
    color: 'text-green-700 dark:text-green-200',
    border: 'border-green-300 dark:border-green-500'
  },
  REJECTED: {
    bg: 'bg-red-100 dark:bg-red-700',
    color: 'text-red-700 dark:text-red-200',
    border: 'border-red-300 dark:border-red-500'
  },
  CANCELLED: {
    bg: 'bg-neutral-400 dark:bg-neutral-600',
    color: 'text-neutral-800 dark:text-neutral-200',
    border: 'border-neutral-500 dark:border-neutral-700'
  },
  DELIVERING: {
    bg: 'bg-purple-100 dark:bg-purple-700',
    color: 'text-purple-700 dark:text-purple-200',
    border: 'border-purple-300 dark:border-purple-500'
  },
  FINISHED: {
    bg: 'bg-green-200 dark:bg-green-800',
    color: 'text-green-800 dark:text-green-300',
    border: 'border-green-400 dark:border-green-600'
  }
}
