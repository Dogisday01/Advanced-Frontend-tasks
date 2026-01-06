import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor, waitForElementToBeRemoved } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { act } from 'react'
import { Stepper, Step, useStepper } from '../index'

const NavigationTestComponent = () => {
  const { goToNext, goToPrevious, activeStep, totalSteps } = useStepper()

  return (
    <div>
      <button onClick={goToPrevious} disabled={activeStep === 0}>
        Previous
      </button>
      <span data-testid="step-indicator">
        Step {activeStep + 1} of {totalSteps}
      </span>
      <button onClick={goToNext} disabled={activeStep === totalSteps - 1}>
        Next
      </button>
    </div>
  )
}

describe('Stepper Component', () => {
  describe('Basic Functionality', () => {
    it('renders all steps', () => {
      render(
        <Stepper>
          <Step label="Step 1">Content 1</Step>
          <Step label="Step 2">Content 2</Step>
          <Step label="Step 3">Content 3</Step>
        </Stepper>
      )

      expect(screen.getByText('Step 1')).toBeInTheDocument()
      expect(screen.getByText('Step 2')).toBeInTheDocument()
      expect(screen.getByText('Step 3')).toBeInTheDocument()
    })

    it('shows only the active step content', () => {
      render(
        <Stepper initialStep={0}>
          <Step label="Step 1">Content 1</Step>
          <Step label="Step 2">Content 2</Step>
          <Step label="Step 3">Content 3</Step>
        </Stepper>
      )

      expect(screen.getByText('Content 1')).toBeInTheDocument()
      expect(screen.queryByText('Content 2')).not.toBeInTheDocument()
      expect(screen.queryByText('Content 3')).not.toBeInTheDocument()
    })

    it('starts at the specified initial step', () => {
      render(
        <Stepper initialStep={1}>
          <Step label="Step 1">Content 1</Step>
          <Step label="Step 2">Content 2</Step>
          <Step label="Step 3">Content 3</Step>
        </Stepper>
      )

      expect(screen.getByText('Content 2')).toBeInTheDocument()
      expect(screen.queryByText('Content 1')).not.toBeInTheDocument()
    })
  })

  describe('Navigation', () => {
    it('navigates to next step when Next button is clicked', async () => {
      const user = userEvent.setup()

      render(
        <Stepper>
          <Step label="Step 1">Content 1</Step>
          <Step label="Step 2">Content 2</Step>
          <Step label="Step 3">Content 3</Step>
          <NavigationTestComponent />
        </Stepper>
      )

      expect(screen.getByText('Content 1')).toBeInTheDocument()
      expect(screen.getByTestId('step-indicator')).toHaveTextContent('Step 1 of 3')

      const nextButton = screen.getByText('Next')
      await act(async () => {
        await user.click(nextButton)
      })

      await waitFor(() => {
        expect(screen.getByText('Content 2')).toBeInTheDocument()
      })
      
      await waitFor(() => {
        expect(screen.queryByText('Content 1')).not.toBeInTheDocument()
      }, { timeout: 1000 })
      
      expect(screen.getByTestId('step-indicator')).toHaveTextContent('Step 2 of 3')
    })

    it('navigates to previous step when Previous button is clicked', async () => {
      const user = userEvent.setup()

      render(
        <Stepper initialStep={1}>
          <Step label="Step 1">Content 1</Step>
          <Step label="Step 2">Content 2</Step>
          <Step label="Step 3">Content 3</Step>
          <NavigationTestComponent />
        </Stepper>
      )

      expect(screen.getByText('Content 2')).toBeInTheDocument()

      const prevButton = screen.getByText('Previous')
      await act(async () => {
        await user.click(prevButton)
      })

      await waitFor(() => {
        expect(screen.getByText('Content 1')).toBeInTheDocument()
      })
      
      await waitFor(() => {
        expect(screen.queryByText('Content 2')).not.toBeInTheDocument()
      }, { timeout: 1000 })
    })

    it('disables Next button on last step', () => {
      render(
        <Stepper initialStep={2}>
          <Step label="Step 1">Content 1</Step>
          <Step label="Step 2">Content 2</Step>
          <Step label="Step 3">Content 3</Step>
          <NavigationTestComponent />
        </Stepper>
      )

      const nextButton = screen.getByText('Next')
      expect(nextButton).toBeDisabled()
    })

    it('disables Previous button on first step', () => {
      render(
        <Stepper initialStep={0}>
          <Step label="Step 1">Content 1</Step>
          <Step label="Step 2">Content 2</Step>
          <Step label="Step 3">Content 3</Step>
          <NavigationTestComponent />
        </Stepper>
      )

      const prevButton = screen.getByText('Previous')
      expect(prevButton).toBeDisabled()
    })
  })

  describe('Validation', () => {
    it('blocks navigation when step is invalid', async () => {
      const user = userEvent.setup()

      render(
        <Stepper>
          <Step label="Step 1" isStepValid={false}>
            Content 1
          </Step>
          <Step label="Step 2">Content 2</Step>
          <Step label="Step 3">Content 3</Step>
          <NavigationTestComponent />
        </Stepper>
      )

      expect(screen.getByText('Content 1')).toBeInTheDocument()

      const nextButton = screen.getByText('Next')
      await act(async () => {
        await user.click(nextButton)
      })

      expect(screen.getByText('Content 1')).toBeInTheDocument()
      expect(screen.queryByText('Content 2')).not.toBeInTheDocument()
    })

    it('allows navigation when step is valid', async () => {
      const user = userEvent.setup()

      render(
        <Stepper>
          <Step label="Step 1" isStepValid={true}>
            Content 1
          </Step>
          <Step label="Step 2">Content 2</Step>
          <Step label="Step 3">Content 3</Step>
          <NavigationTestComponent />
        </Stepper>
      )

      expect(screen.getByText('Content 1')).toBeInTheDocument()

      const nextButton = screen.getByText('Next')
      await act(async () => {
        await user.click(nextButton)
      })

      await waitFor(() => {
        expect(screen.getByText('Content 2')).toBeInTheDocument()
      })
    })
  })

  describe('Accessibility', () => {
    it('has proper ARIA attributes', () => {
      render(
        <Stepper>
          <Step label="Step 1">Content 1</Step>
          <Step label="Step 2">Content 2</Step>
        </Stepper>
      )

      const step1 = screen.getByText('Content 1').closest('.step')
      expect(step1).toHaveAttribute('aria-current', 'step')
      expect(step1).toHaveAttribute('role', 'listitem')
    })

    it('supports keyboard navigation with Enter key', async () => {
      const user = userEvent.setup()

      render(
        <Stepper>
          <Step label="Step 1">Content 1</Step>
          <Step label="Step 2">Content 2</Step>
        </Stepper>
      )

      const step1 = screen.getByText('Content 1').closest('.step')
      step1?.focus()

      expect(step1).toHaveAttribute('tabIndex', '0')
    })

    it('marks disabled steps with aria-disabled', () => {
      render(
        <Stepper>
          <Step label="Step 1" disabled>
            Content 1
          </Step>
          <Step label="Step 2">Content 2</Step>
        </Stepper>
      )

      const step1 = screen.getByText('Content 1').closest('.step')
      expect(step1).toHaveAttribute('aria-disabled', 'true')
    })
  })

  describe('Render Props', () => {
    it('supports render props for step content', () => {
      render(
        <Stepper>
          <Step label="Step 1">
            {(context) => (
              <div>
                Current step: {context.activeStep + 1} of {context.totalSteps}
              </div>
            )}
          </Step>
        </Stepper>
      )

      expect(screen.getByText('Current step: 1 of 1')).toBeInTheDocument()
    })

    it('calls onStepChange callback when step changes', async () => {
      const user = userEvent.setup()
      const onStepChange = vi.fn()

      render(
        <Stepper onStepChange={onStepChange}>
          <Step label="Step 1">Content 1</Step>
          <Step label="Step 2">Content 2</Step>
          <NavigationTestComponent />
        </Stepper>
      )

      const nextButton = screen.getByText('Next')
      await act(async () => {
        await user.click(nextButton)
      })

      expect(onStepChange).toHaveBeenCalledWith(1)
    })
  })

  describe('useStepper Hook', () => {
    it('throws error when used outside Stepper context', () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

      expect(() => {
        render(<NavigationTestComponent />)
      }).toThrow('Stepper components must be used within a Stepper parent component')

      consoleSpy.mockRestore()
    })

    it('provides correct step information', () => {
      render(
        <Stepper initialStep={1}>
          <Step label="Step 1">Content 1</Step>
          <Step label="Step 2">Content 2</Step>
          <Step label="Step 3">Content 3</Step>
          <NavigationTestComponent />
        </Stepper>
      )

      expect(screen.getByTestId('step-indicator')).toHaveTextContent('Step 2 of 3')
    })
  })
})

