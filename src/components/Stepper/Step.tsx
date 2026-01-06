import { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStepperContext } from './StepperContext'
import { StepProps } from './types'
import './Step.css'

export const Step: React.FC<StepProps> = ({
  stepIndex = 0,
  label,
  description,
  isStepValid: externalIsStepValid,
  disabled = false,
  showValidationError = true,
  children,
  className = '',
  renderStepHeader,
}) => {
  const context = useStepperContext()
  const {
    activeStep,
    totalSteps,
    isStepValid: contextIsStepValid,
    setStepValidation,
  } = context

  const stepRef = useRef<HTMLDivElement>(null)

  const isActive = activeStep === stepIndex

  const isValid = externalIsStepValid !== undefined 
    ? externalIsStepValid 
    : contextIsStepValid(stepIndex)

  useEffect(() => {
    if (externalIsStepValid !== undefined) {
      setStepValidation(stepIndex, externalIsStepValid)
    }
  }, [externalIsStepValid, stepIndex, setStepValidation])

  const getStepStatus = () => {
    if (disabled) return 'disabled'
    if (isActive) return 'step'
    if (activeStep > stepIndex) return 'complete'
    return 'pending'
  }

  const stepStatus = getStepStatus()

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (disabled) return

    const target = event.target as HTMLElement
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
      return
    }

    switch (event.key) {
      case 'Enter':
      case ' ':
        event.preventDefault()
        if (!isActive) {
          context.goToStep(stepIndex)
        }
        break
      case 'ArrowRight':
        event.preventDefault()
        if (stepIndex < totalSteps - 1) {
          context.goToStep(stepIndex + 1)
        }
        break
      case 'ArrowLeft':
        event.preventDefault()
        if (stepIndex > 0) {
          context.goToStep(stepIndex - 1)
        }
        break
      default:
        break
    }
  }

  const stepVariants = {
    hidden: {
      opacity: 0,
      x: 20,
      scale: 0.95,
    },
    visible: {
      opacity: 1,
      x: 0,
      scale: 1,
      transition: {
        duration: 0.3,
        ease: 'easeOut',
      },
    },
    exit: {
      opacity: 0,
      x: -20,
      scale: 0.95,
      transition: {
        duration: 0.2,
        ease: 'easeIn',
      },
    },
  }

  const renderContent = () => {
    if (typeof children === 'function') {
      return children(context)
    }
    return children
  }

  return (
    <div
      ref={stepRef}
      className={`step ${className} ${isActive ? 'step-active' : ''} ${disabled ? 'step-disabled' : ''}`}
      role="listitem"
      aria-current={isActive ? 'step' : undefined}
      aria-disabled={disabled}
      aria-label={label || `Step ${stepIndex + 1}`}
      tabIndex={disabled ? -1 : 0}
      onKeyDown={handleKeyDown}
      data-step-index={stepIndex}
      data-step-status={stepStatus}
    >
      {renderStepHeader && (
        <div className="step-header">
          {renderStepHeader(context)}
        </div>
      )}

      {(label || description) && (
        <div className="step-info">
          {label && (
            <h3 className="step-label" id={`step-label-${stepIndex}`}>
              {label}
            </h3>
          )}
          {description && (
            <p className="step-description" id={`step-description-${stepIndex}`}>
              {description}
            </p>
          )}
        </div>
      )}

      <AnimatePresence mode="wait">
        {isActive && (
          <motion.div
            key={`step-content-${stepIndex}`}
            variants={stepVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="step-content"
            aria-labelledby={label ? `step-label-${stepIndex}` : undefined}
            aria-describedby={description ? `step-description-${stepIndex}` : undefined}
          >
            {renderContent()}
          </motion.div>
        )}
      </AnimatePresence>

      {!isValid && isActive && showValidationError && (
        <div
          className="step-validation-error"
          role="alert"
          aria-live="polite"
        >
          This step contains validation errors. Please fix them before proceeding.
        </div>
      )}
    </div>
  )
}

