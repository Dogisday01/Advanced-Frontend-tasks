import { ReactNode } from 'react'

export interface StepperContextValue {
  activeStep: number
  totalSteps: number
  stepValidations: boolean[]
  goToNext: () => void
  goToPrevious: () => void
  goToStep: (stepIndex: number) => void
  isStepValid: (stepIndex: number) => boolean
  setStepValidation: (stepIndex: number, isValid: boolean) => void
}

export interface StepperProps {
  initialStep?: number
  children: ReactNode
  className?: string
  renderNavigation?: (context: StepperContextValue) => ReactNode
  onStepChange?: (stepIndex: number) => void
}

export interface StepProps {
  stepIndex?: number
  label?: string
  description?: string
  isStepValid?: boolean
  disabled?: boolean
  showValidationError?: boolean
  children: ReactNode | ((context: StepperContextValue) => ReactNode)
  className?: string
  renderStepHeader?: (context: StepperContextValue) => ReactNode
}

