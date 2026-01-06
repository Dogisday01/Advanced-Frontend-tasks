import { useState, useCallback, useMemo, useEffect, useRef, ReactElement, cloneElement, Children } from 'react'
import { StepperContext } from './StepperContext'
import { StepperProps, StepperContextValue } from './types'
import { Step } from './Step'
import './Stepper.css'

export const Stepper: React.FC<StepperProps> = ({
  initialStep = 0,
  children,
  className = '',
  renderNavigation,
  onStepChange,
}) => {
  const stepCount = useMemo(() => {
    return Children.toArray(children).filter((child) => {
      if (child && typeof child === 'object' && 'type' in child) {
        return (child as ReactElement).type === Step
      }
      return false
    }).length
  }, [children])

  const [activeStep, setActiveStep] = useState<number>(initialStep)
  const [stepValidations, setStepValidations] = useState<boolean[]>(
    new Array(stepCount).fill(true)
  )

  const goToNext = useCallback(() => {
    if (activeStep < stepCount - 1 && stepValidations[activeStep]) {
      const nextStep = activeStep + 1
      setActiveStep(nextStep)
      onStepChange?.(nextStep)
    }
  }, [activeStep, stepCount, stepValidations, onStepChange])

  const goToPrevious = useCallback(() => {
    if (activeStep > 0) {
      const prevStep = activeStep - 1
      setActiveStep(prevStep)
      onStepChange?.(prevStep)
    }
  }, [activeStep, onStepChange])

  const goToStep = useCallback(
    (stepIndex: number) => {
      if (stepIndex >= 0 && stepIndex < stepCount) {
        const canNavigate = stepIndex <= activeStep || 
          stepValidations.slice(0, stepIndex).every((valid) => valid)
        
        if (canNavigate) {
          setActiveStep(stepIndex)
          onStepChange?.(stepIndex)
        }
      }
    },
    [activeStep, stepCount, stepValidations, onStepChange]
  )

  const isStepValid = useCallback(
    (stepIndex: number): boolean => {
      return stepValidations[stepIndex] ?? true
    },
    [stepValidations]
  )

  const setStepValidation = useCallback((stepIndex: number, isValid: boolean) => {
    setStepValidations((prev) => {
      const next = [...prev]
      next[stepIndex] = isValid
      return next
    })
  }, [])

  const contextValue: StepperContextValue = useMemo(
    () => ({
      activeStep,
      totalSteps: stepCount,
      stepValidations,
      goToNext,
      goToPrevious,
      goToStep,
      isStepValid,
      setStepValidation,
    }),
    [activeStep, stepCount, stepValidations, goToNext, goToPrevious, goToStep, isStepValid, setStepValidation]
  )

  const childrenWithProps = useMemo(() => {
    let stepIndex = 0
    return Children.map(children, (child) => {
      if (child && typeof child === 'object' && 'type' in child) {
        const childElement = child as ReactElement
        if (childElement.type === Step) {
          return cloneElement(childElement, {
            stepIndex: stepIndex++,
          })
        }
      }
      return child
    })
  }, [children])

  const stepperRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const stepperElement = stepperRef.current
      
      if (!stepperElement) {
        return
      }

      const target = event.target as HTMLElement
      const isInsideStepper = stepperElement.contains(target)
      
      if (event.key === 'PageDown' || event.key === 'PageUp') {
        if (isInsideStepper) {
          const isInInput = target.tagName === 'INPUT' || 
                           target.tagName === 'TEXTAREA' || 
                           target.isContentEditable ||
                           target.closest('input') ||
                           target.closest('textarea')
          
          if (!isInInput) {
            event.preventDefault()
            
            if (event.key === 'PageDown' && activeStep < stepCount - 1 && stepValidations[activeStep]) {
              goToNext()
              setTimeout(() => {
                stepperElement.focus()
              }, 0)
            } else if (event.key === 'PageUp' && activeStep > 0) {
              goToPrevious()
              setTimeout(() => {
                stepperElement.focus()
              }, 0)
            }
          }
        }
        return
      }

      if (!isInsideStepper) {
        return
      }
      
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable ||
        target.closest('input') ||
        target.closest('textarea')
      ) {
        return
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [activeStep, stepCount, stepValidations, goToNext, goToPrevious])

  return (
    <StepperContext.Provider value={contextValue}>
      <div
        ref={stepperRef}
        className={`stepper ${className}`}
        role="group"
        aria-label="Stepper"
        tabIndex={0}
      >
        {renderNavigation && renderNavigation(contextValue)}
        
        <div className="stepper-content">
          {childrenWithProps}
        </div>
      </div>
    </StepperContext.Provider>
  )
}

