import { createContext, useContext } from 'react'
import { StepperContextValue } from './types'

export const StepperContext = createContext<StepperContextValue | null>(null)

export const useStepperContext = (): StepperContextValue => {
  const context = useContext(StepperContext)
  
  if (!context) {
    throw new Error(
      'Stepper components must be used within a Stepper parent component'
    )
  }
  
  return context
}

