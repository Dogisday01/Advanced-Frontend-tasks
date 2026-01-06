import { useState, useCallback, useEffect } from 'react'
import { Stepper, Step, useStepper } from '../components/Stepper'
import './UsageExample.css'

const FormInput: React.FC<{
  id: string
  type: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  onBlur: () => void
  ariaRequired?: boolean
  ariaInvalid?: boolean
  className?: string
  placeholder?: string
}> = ({ id, type, value, onChange, onBlur, ariaRequired, ariaInvalid, className, placeholder }) => {
  const { goToNext, activeStep, totalSteps, isStepValid } = useStepper()

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      
      const currentStepElement = e.currentTarget.closest('.step')
      if (!currentStepElement) return

      const allInputs = Array.from(
        currentStepElement.querySelectorAll('input[type="text"], input[type="email"], input[type="tel"]')
      ) as HTMLInputElement[]

      const currentIndex = allInputs.findIndex(input => input.id === id)
      
      if (currentIndex !== -1 && currentIndex < allInputs.length - 1) {
        const nextInput = allInputs[currentIndex + 1]
        nextInput.focus()
        } else {
          if (activeStep < totalSteps - 1 && isStepValid(activeStep)) {
            const nextStepIndex = activeStep + 1
            goToNext()
            setTimeout(() => {
              const nextStepElement = document.querySelector(`[data-step-index="${nextStepIndex}"]`)
              if (nextStepElement) {
                const firstInput = nextStepElement.querySelector('input[type="text"], input[type="email"], input[type="tel"]') as HTMLInputElement
                if (firstInput) {
                  firstInput.focus()
                }
              }
            }, 100)
          }
        }
    }
  }

  return (
    <input
      id={id}
      type={type}
      value={value}
      onChange={onChange}
      onKeyDown={handleKeyDown}
      onBlur={onBlur}
      aria-required={ariaRequired}
      aria-invalid={ariaInvalid}
      className={className}
      placeholder={placeholder}
    />
  )
}

const StepIndicator = (context: ReturnType<typeof useStepper>) => {
  const { activeStep, totalSteps, goToStep, isStepValid } = context

  return (
    <nav className="step-indicator-nav" aria-label="Steps">
      <ol className="step-indicator-list" role="list">
        {Array.from({ length: totalSteps }).map((_, index) => {
          const stepNumber = index + 1
          const isActive = activeStep === index
          const isCompleted = activeStep > index
          const isValid = isStepValid(index)
          const status = isActive ? 'current' : isCompleted ? 'completed' : 'pending'

          return (
            <li
              key={index}
              className={`step-indicator-item step-indicator-item-${status} ${!isValid && isActive ? 'step-indicator-item-invalid' : ''}`}
            >
              <button
                type="button"
                onClick={() => goToStep(index)}
                className="step-indicator-button"
                aria-current={isActive ? 'step' : undefined}
                aria-label={`Step ${stepNumber}: ${status}`}
                disabled={!isValid && !isCompleted}
              >
                <span className="step-indicator-number">{stepNumber}</span>
                <span className="step-indicator-label">Step {stepNumber}</span>
              </button>
              {index < totalSteps - 1 && (
                <span
                  className={`step-indicator-connector ${isCompleted ? 'step-indicator-connector-completed' : ''}`}
                  aria-hidden="true"
                />
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

export const UsageExample: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    zipCode: '',
    termsAccepted: false,
  })

  const [step1Valid, setStep1Valid] = useState(false)
  const [step2Valid, setStep2Valid] = useState(false)
  const [step3Valid, setStep3Valid] = useState(false)
  
  const [step1Touched, setStep1Touched] = useState(false)
  const [step2Touched, setStep2Touched] = useState(false)
  const [step3Touched, setStep3Touched] = useState(false)

  const validateStep1 = useCallback(() => {
    const isValid = formData.name.trim() !== '' && 
                   formData.email.trim() !== '' && 
                   /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)
    setStep1Valid(isValid)
    return isValid
  }, [formData.name, formData.email])

  const validateStep2 = useCallback(() => {
    const isValid = formData.phone.trim() !== '' && 
                   /^[\d\s\-\(\)]+$/.test(formData.phone)
    setStep2Valid(isValid)
    return isValid
  }, [formData.phone])

  const validateStep3 = useCallback(() => {
    const isValid = formData.address.trim() !== '' && 
                   formData.city.trim() !== '' && 
                   formData.zipCode.trim() !== '' &&
                   formData.termsAccepted
    setStep3Valid(isValid)
    return isValid
  }, [formData.address, formData.city, formData.zipCode, formData.termsAccepted])

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  useEffect(() => {
    validateStep1()
  }, [formData.name, formData.email, validateStep1])

  useEffect(() => {
    validateStep2()
  }, [formData.phone, validateStep2])

  useEffect(() => {
    validateStep3()
  }, [formData.address, formData.city, formData.zipCode, formData.termsAccepted, validateStep3])

  const handleBlur = (step: number) => {
    switch (step) {
      case 0:
        setStep1Touched(true)
        validateStep1()
        break
      case 1:
        setStep2Touched(true)
        validateStep2()
        break
      case 2:
        setStep3Touched(true)
        validateStep3()
        break
    }
  }


  const NavigationControls = () => {
    const { goToNext, goToPrevious, activeStep, totalSteps, isStepValid } = useStepper()
    const isFirstStep = activeStep === 0
    const isLastStep = activeStep === totalSteps - 1
    const canProceed = isStepValid(activeStep)

    const handleNextClick = () => {
      switch (activeStep) {
        case 0:
          setStep1Touched(true)
          validateStep1()
          break
        case 1:
          setStep2Touched(true)
          validateStep2()
          break
        case 2:
          setStep3Touched(true)
          validateStep3()
          break
      }
      if (canProceed) {
        goToNext()
      }
    }

    const handleFinishClick = () => {
      setStep3Touched(true)
      validateStep3()
      if (step3Valid) {
        console.log('Form submitted:', formData)
        alert('Form submitted successfully!')
      }
    }

    return (
      <div className="navigation-controls" role="toolbar" aria-label="Step navigation">
        <button
          type="button"
          onClick={goToPrevious}
          disabled={isFirstStep}
            aria-label="Go to previous step (or press PageUp)"
          className="nav-button nav-button-prev"
        >
          Previous
        </button>
        <span className="step-indicator" aria-live="polite">
          Step {activeStep + 1} of {totalSteps}
        </span>
        {isLastStep ? (
          <button
            type="button"
            onClick={handleFinishClick}
            disabled={!step3Valid}
            aria-label="Finish and submit form (or press Enter)"
            className="nav-button nav-button-finish"
          >
            Finish
          </button>
        ) : (
          <button
            type="button"
            onClick={handleNextClick}
            disabled={!canProceed}
            aria-label="Go to next step (or press PageDown)"
            className="nav-button nav-button-next"
          >
            Next
          </button>
        )}
      </div>
    )
  }

  return (
    <div className="usage-example">
      <h1>Multi-Step Form Example</h1>
      <p>This example demonstrates the Stepper component with validation, custom navigation, and render props.</p>

      <Stepper
        initialStep={0}
        renderNavigation={StepIndicator}
        onStepChange={(step) => {
          console.log(`Step changed to: ${step}`)
        }}
      >
        <Step
          label="Personal Information"
          description="Please provide your name and email address"
          isStepValid={step1Valid}
          showValidationError={step1Touched}
          renderStepHeader={() => (
            <div className="step-header-custom">
              <h2>Step 1 of 3</h2>
            </div>
          )}
        >
          <div className="form-step">
            <div className="form-group">
              <label htmlFor="name">
                Full Name <span className="required">*</span>
              </label>
              <FormInput
                id="name"
                type="text"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                onBlur={() => handleBlur(0)}
                ariaRequired={true}
                ariaInvalid={!step1Valid && formData.name !== ''}
                className={!step1Valid && formData.name !== '' ? 'input-error' : ''}
              />
              {!step1Valid && formData.name === '' && (
                <span className="error-message" role="alert">
                  Name is required
                </span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="email">
                Email Address <span className="required">*</span>
              </label>
              <FormInput
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                onBlur={() => handleBlur(0)}
                ariaRequired={true}
                ariaInvalid={!step1Valid && formData.email !== ''}
                className={!step1Valid && formData.email !== '' ? 'input-error' : ''}
              />
              {!step1Valid && formData.email !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email) && (
                <span className="error-message" role="alert">
                  Please enter a valid email address
                </span>
              )}
            </div>
          </div>
        </Step>

        <Step
          label="Contact Information"
          description="Please provide your phone number"
          isStepValid={step2Valid}
          showValidationError={step2Touched}
          renderStepHeader={() => (
            <div className="step-header-custom">
              <h2>Step 2 of 3</h2>
            </div>
          )}
        >
          <div className="form-step">
            <div className="form-group">
              <label htmlFor="phone">
                Phone Number <span className="required">*</span>
              </label>
              <FormInput
                id="phone"
                type="tel"
                value={formData.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                onBlur={() => handleBlur(1)}
                ariaRequired={true}
                ariaInvalid={!step2Valid && formData.phone !== ''}
                className={!step2Valid && formData.phone !== '' ? 'input-error' : ''}
                placeholder="(555) 123-4567"
              />
              {!step2Valid && formData.phone !== '' && (
                <span className="error-message" role="alert">
                  Please enter a valid phone number
                </span>
              )}
            </div>
          </div>
        </Step>

        <Step
          label="Address & Terms"
          description="Please provide your address and accept the terms"
          isStepValid={step3Valid}
          showValidationError={step3Touched}
          renderStepHeader={() => (
            <div className="step-header-custom">
              <h2>Step 3 of 3</h2>
            </div>
          )}
        >
          <div className="form-step">
            <div className="form-group">
              <label htmlFor="address">
                Street Address <span className="required">*</span>
              </label>
              <FormInput
                id="address"
                type="text"
                value={formData.address}
                onChange={(e) => handleInputChange('address', e.target.value)}
                onBlur={() => handleBlur(2)}
                ariaRequired={true}
                ariaInvalid={!step3Valid && formData.address !== ''}
                className={!step3Valid && formData.address !== '' ? 'input-error' : ''}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="city">
                  City <span className="required">*</span>
                </label>
                <FormInput
                  id="city"
                  type="text"
                  value={formData.city}
                  onChange={(e) => handleInputChange('city', e.target.value)}
                  onBlur={() => handleBlur(2)}
                  ariaRequired={true}
                  ariaInvalid={!step3Valid && formData.city !== ''}
                  className={!step3Valid && formData.city !== '' ? 'input-error' : ''}
                />
              </div>

              <div className="form-group">
                <label htmlFor="zipCode">
                  ZIP Code <span className="required">*</span>
                </label>
                <FormInput
                  id="zipCode"
                  type="text"
                  value={formData.zipCode}
                  onChange={(e) => handleInputChange('zipCode', e.target.value)}
                  onBlur={() => handleBlur(2)}
                  ariaRequired={true}
                  ariaInvalid={!step3Valid && formData.zipCode !== ''}
                  className={!step3Valid && formData.zipCode !== '' ? 'input-error' : ''}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={formData.termsAccepted}
                  onChange={(e) => handleInputChange('termsAccepted', e.target.checked)}
                  onBlur={() => handleBlur(2)}
                  aria-required="true"
                  aria-invalid={!step3Valid}
                />
                <span>
                  I accept the terms and conditions <span className="required">*</span>
                </span>
              </label>
              {!step3Valid && !formData.termsAccepted && (
                <span className="error-message" role="alert">
                  You must accept the terms and conditions
                </span>
              )}
            </div>
          </div>
        </Step>

        <NavigationControls />
      </Stepper>

      <div className="form-summary">
        <h3>Form Data Preview:</h3>
        <pre>{JSON.stringify(formData, null, 2)}</pre>
      </div>
    </div>
  )
}

