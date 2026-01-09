import { Fragment } from 'react'
import { CheckIcon } from '@heroicons/react/24/solid'
import { WizardStep, StepId } from './useOrderWizard'

interface StepProgressBarProps {
  steps: WizardStep[]
  currentStepId: StepId
  completedSteps: Set<StepId>
  isStepAccessible: (stepId: StepId) => boolean
  onStepClick: (stepId: StepId) => void
}

export function StepProgressBar({
  steps,
  currentStepId,
  completedSteps,
  isStepAccessible,
  onStepClick
}: StepProgressBarProps) {
  return (
    <div className="flex w-full items-center justify-between gap-1 overflow-x-auto px-2 py-3 sm:gap-2 sm:px-4">
      {steps.map((step, index) => {
        const isCompleted = completedSteps.has(step.id)
        const isCurrent = step.id === currentStepId
        const isAccessible = isStepAccessible(step.id)

        const buttonClass = isCurrent
          ? 'border-primary bg-primary text-primary-foreground'
          : isCompleted
            ? 'border-success bg-success-50 text-success-700 hover:bg-success-100'
            : isAccessible
              ? 'border-default-200 bg-default-50 text-default-600 hover:bg-default-100'
              : 'cursor-not-allowed border-default-100 bg-default-50/50 text-default-300'

        const numberClass = isCurrent
          ? 'bg-primary-foreground text-primary'
          : isCompleted
            ? 'bg-success text-white'
            : 'bg-default-200 text-default-600'

        const connectorClass = completedSteps.has(step.id)
          ? 'bg-success'
          : 'bg-default-200'

        return (
          <Fragment key={step.id}>
            <button
              type="button"
              onClick={() => onStepClick(step.id)}
              disabled={!isAccessible}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-2 py-1.5 transition-all sm:gap-2 sm:px-3 sm:py-2 ${buttonClass}`}
            >
              <span
                className={`flex size-5 items-center justify-center rounded-full text-xs font-bold sm:size-6 ${numberClass}`}
              >
                {isCompleted && !isCurrent ? (
                  <CheckIcon className="size-3 sm:size-4" />
                ) : (
                  index + 1
                )}
              </span>
              <span className="hidden text-sm font-medium sm:inline">
                {step.shortLabel}
              </span>
            </button>

            {index < steps.length - 1 && (
              <div className={`h-0.5 w-4 shrink-0 sm:w-8 ${connectorClass}`} />
            )}
          </Fragment>
        )
      })}
    </div>
  )
}
