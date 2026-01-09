import { useState, useMemo, useCallback } from 'react'
import { Company, DeliveryType } from 'dtos'

export type StepId = 'store' | 'type' | 'delivery' | 'products' | 'summary'

export interface WizardStep {
  id: StepId
  label: string
  shortLabel: string
}

const STEPS: WizardStep[] = [
  { id: 'store', label: 'Seleção de Loja', shortLabel: 'Loja' },
  { id: 'type', label: 'Tipo de Pedido', shortLabel: 'Tipo' },
  { id: 'delivery', label: 'Dados de Entrega', shortLabel: 'Entrega' },
  { id: 'products', label: 'Produtos', shortLabel: 'Produtos' },
  { id: 'summary', label: 'Resumo e Pagamento', shortLabel: 'Resumo' }
]

interface WizardContext {
  selectedCompany: Company | null
  hasCompanyContext: boolean
  deliveryType: DeliveryType
  linesCount: number
  hasCoordinates: boolean
  paymentMethod: string
  hasCustomer: boolean
}

interface UseOrderWizardReturn {
  currentStep: StepId
  visibleSteps: WizardStep[]
  completedSteps: Set<StepId>
  isStepAccessible: (stepId: StepId) => boolean
  isStepComplete: (stepId: StepId) => boolean
  goToStep: (stepId: StepId) => void
  goToNextStep: () => void
  goToPreviousStep: () => void
  isFirstStep: boolean
  isLastStep: boolean
  currentStepIndex: number
  totalVisibleSteps: number
}

export function useOrderWizard(context: WizardContext): UseOrderWizardReturn {
  const {
    selectedCompany,
    hasCompanyContext,
    deliveryType,
    linesCount,
    hasCoordinates,
    paymentMethod,
    hasCustomer
  } = context

  // Determine initial step based on context
  const initialStep: StepId = hasCompanyContext ? 'type' : 'store'
  const [currentStep, setCurrentStep] = useState<StepId>(initialStep)

  // Calculate visible steps (hide delivery step for TAKEOUT)
  const visibleSteps = useMemo(() => {
    return STEPS.filter((step) => {
      if (step.id === 'store' && hasCompanyContext) return false

      if (step.id === 'delivery' && deliveryType === 'TAKEOUT') return false

      return true
    })
  }, [hasCompanyContext, deliveryType])

  // Check if a step is complete
  const isStepComplete = useCallback(
    (stepId: StepId): boolean => {
      switch (stepId) {
        case 'store':
          return !!selectedCompany

        case 'type':
          return !!deliveryType

        case 'delivery': {
          if (deliveryType !== 'DELIVERY') return true

          return hasCoordinates
        }

        case 'products':
          return linesCount > 0

        case 'summary':
          return !!paymentMethod && hasCustomer

        default:
          return false
      }
    },
    [
      selectedCompany,
      deliveryType,
      hasCoordinates,
      linesCount,
      paymentMethod,
      hasCustomer
    ]
  )

  // Calculate completed steps
  const completedSteps = useMemo(() => {
    const completed = new Set<StepId>()

    for (const step of STEPS) {
      if (isStepComplete(step.id)) {
        completed.add(step.id)
      }
    }

    return completed
  }, [isStepComplete])

  // Check if a step is accessible (all previous visible steps must be complete)
  const isStepAccessible = useCallback(
    (stepId: StepId): boolean => {
      const stepIndex = visibleSteps.findIndex((s) => s.id === stepId)

      if (stepIndex === -1) return false

      if (stepIndex === 0) return true

      // Check all previous steps are complete
      for (let i = 0; i < stepIndex; i++) {
        if (!isStepComplete(visibleSteps[i].id)) {
          return false
        }
      }

      return true
    },
    [visibleSteps, isStepComplete]
  )

  // Navigation functions
  const goToStep = useCallback(
    (stepId: StepId) => {
      if (isStepAccessible(stepId)) {
        setCurrentStep(stepId)
      }
    },
    [isStepAccessible]
  )

  const goToNextStep = useCallback(() => {
    const currentIndex = visibleSteps.findIndex((s) => s.id === currentStep)

    if (currentIndex < visibleSteps.length - 1) {
      const nextStep = visibleSteps[currentIndex + 1]

      if (isStepAccessible(nextStep.id)) {
        setCurrentStep(nextStep.id)
      }
    }
  }, [visibleSteps, currentStep, isStepAccessible])

  const goToPreviousStep = useCallback(() => {
    const currentIndex = visibleSteps.findIndex((s) => s.id === currentStep)

    if (currentIndex > 0) {
      setCurrentStep(visibleSteps[currentIndex - 1].id)
    }
  }, [visibleSteps, currentStep])

  // Calculate position info
  const currentStepIndex = visibleSteps.findIndex((s) => s.id === currentStep)

  const isFirstStep = currentStepIndex === 0

  const isLastStep = currentStepIndex === visibleSteps.length - 1

  return {
    currentStep,
    visibleSteps,
    completedSteps,
    isStepAccessible,
    isStepComplete,
    goToStep,
    goToNextStep,
    goToPreviousStep,
    isFirstStep,
    isLastStep,
    currentStepIndex,
    totalVisibleSteps: visibleSteps.length
  }
}
