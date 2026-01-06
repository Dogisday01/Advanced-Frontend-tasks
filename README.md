# Stepper Component Library

A flexible and reusable Stepper component library built with React, implementing the **Compound Components** and **Render Props** patterns. This industrial-grade component provides full accessibility support, validation, animations, and TypeScript strict typing.

## Features

- ✅ **Compound Components Pattern** - Clean API: `<Stepper><Step>...</Step></Stepper>`
- ✅ **Render Props Pattern** - Full customization of step content and navigation
- ✅ **React Context API** - No prop drilling, synchronized state management
- ✅ **Full Accessibility (A11y)** - Keyboard navigation, ARIA attributes, screen reader support
- ✅ **Validation Support** - Block navigation when steps are invalid
- ✅ **Smooth Animations** - Powered by Framer Motion
- ✅ **TypeScript** - Strict typing for all components and hooks
- ✅ **Custom Hook** - `useStepper` for external navigation control
- ✅ **Unit Tests** - Comprehensive test coverage with React Testing Library

## Installation

```bash
npm install
```

## Development

```bash
npm run dev
```

## Building

```bash
npm run build
```

## Testing

```bash
npm run test
```

## Architecture

### Compound Components Pattern

The Stepper uses the Compound Components pattern, allowing you to compose the component like this:

```tsx
<Stepper>
  <Step label="Step 1">Content 1</Step>
  <Step label="Step 2">Content 2</Step>
  <Step label="Step 3">Content 3</Step>
</Stepper>
```

### State Management

State is managed through React Context API, eliminating the need for prop drilling. The `StepperContext` provides:

- `activeStep`: Current active step index
- `totalSteps`: Total number of steps
- `stepValidations`: Array of validation states
- `goToNext()`: Navigate to next step
- `goToPrevious()`: Navigate to previous step
- `goToStep(index)`: Navigate to specific step
- `isStepValid(index)`: Check if step is valid
- `setStepValidation(index, isValid)`: Set validation state

### Render Props Pattern

Both the `Stepper` and `Step` components support render props for maximum flexibility:

```tsx
// Custom navigation UI
<Stepper
  renderNavigation={(context) => (
    <div>
      <button onClick={context.goToPrevious}>Back</button>
      <span>Step {context.activeStep + 1}</span>
      <button onClick={context.goToNext}>Next</button>
    </div>
  )}
>
  {/* Steps */}
</Stepper>

// Custom step content
<Step>
  {(context) => (
    <div>
      Current: {context.activeStep + 1} of {context.totalSteps}
    </div>
  )}
</Step>
```

## Usage Examples

### Basic Usage

```tsx
import { Stepper, Step } from './components/Stepper'

function MyForm() {
  return (
    <Stepper>
      <Step label="Personal Info">
        <input type="text" placeholder="Name" />
      </Step>
      <Step label="Contact Info">
        <input type="email" placeholder="Email" />
      </Step>
      <Step label="Review">
        <p>Review your information</p>
      </Step>
    </Stepper>
  )
}
```

### With Validation

```tsx
import { Stepper, Step } from './components/Stepper'
import { useState } from 'react'

function ValidatedForm() {
  const [isValid, setIsValid] = useState(false)

  return (
    <Stepper>
      <Step 
        label="Step 1" 
        isStepValid={isValid}
      >
        <input 
          type="text" 
          onChange={(e) => setIsValid(e.target.value.length > 0)}
        />
      </Step>
      <Step label="Step 2">
        Content 2
      </Step>
    </Stepper>
  )
}
```

### Using the useStepper Hook

```tsx
import { Stepper, Step, useStepper } from './components/Stepper'

function NavigationControls() {
  const { goToNext, goToPrevious, activeStep, totalSteps } = useStepper()

  return (
    <div>
      <button onClick={goToPrevious} disabled={activeStep === 0}>
        Previous
      </button>
      <span>Step {activeStep + 1} of {totalSteps}</span>
      <button onClick={goToNext} disabled={activeStep === totalSteps - 1}>
        Next
      </button>
    </div>
  )
}

function MyForm() {
  return (
    <Stepper>
      <Step label="Step 1">Content 1</Step>
      <Step label="Step 2">Content 2</Step>
      <NavigationControls />
    </Stepper>
  )
}
```

### Custom Navigation UI

```tsx
<Stepper
  renderNavigation={(context) => (
    <nav aria-label="Steps">
      <ol>
        {Array.from({ length: context.totalSteps }).map((_, index) => (
          <li key={index}>
            <button
              onClick={() => context.goToStep(index)}
              aria-current={context.activeStep === index ? 'step' : undefined}
            >
              Step {index + 1}
            </button>
          </li>
        ))}
      </ol>
    </nav>
  )}
>
  {/* Steps */}
</Stepper>
```

## Accessibility Features

The component includes comprehensive accessibility support:

- **Keyboard Navigation**: Tab to focus, Enter/Space to activate steps
- **ARIA Attributes**: 
  - `role="list"` and `role="listitem"` for step structure
  - `aria-current="step"` for active step
  - `aria-disabled` for disabled steps
  - `aria-label` and `aria-describedby` for step descriptions
- **Screen Reader Support**: All interactive elements are properly labeled
- **Focus Management**: Proper focus indicators and tab order

## API Reference

### Stepper Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `initialStep` | `number` | `0` | Initial active step index |
| `children` | `ReactNode` | required | Step components |
| `className` | `string` | `''` | Custom CSS class |
| `renderNavigation` | `(context) => ReactNode` | `undefined` | Custom navigation UI render prop |
| `onStepChange` | `(stepIndex: number) => void` | `undefined` | Callback when step changes |

### Step Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `label` | `string` | `undefined` | Step label |
| `description` | `string` | `undefined` | Step description |
| `isStepValid` | `boolean` | `undefined` | Step validation state (blocks navigation if false) |
| `disabled` | `boolean` | `false` | Whether step is disabled |
| `children` | `ReactNode \| (context) => ReactNode` | required | Step content or render prop |
| `className` | `string` | `''` | Custom CSS class |
| `renderStepHeader` | `(context) => ReactNode` | `undefined` | Custom step header render prop |

### useStepper Hook

Returns the `StepperContextValue` object with:

- `activeStep: number` - Current active step index
- `totalSteps: number` - Total number of steps
- `stepValidations: boolean[]` - Array of validation states
- `goToNext(): void` - Navigate to next step
- `goToPrevious(): void` - Navigate to previous step
- `goToStep(stepIndex: number): void` - Navigate to specific step
- `isStepValid(stepIndex: number): boolean` - Check if step is valid
- `setStepValidation(stepIndex: number, isValid: boolean): void` - Set validation state

## Testing

The component includes comprehensive unit tests using Vitest and React Testing Library. Run tests with:

```bash
npm run test
```

Test coverage includes:
- Basic rendering and navigation
- Validation blocking
- Accessibility attributes
- Render props functionality
- useStepper hook behavior

## File Structure

```
src/
├── components/
│   └── Stepper/
│       ├── Stepper.tsx          # Main Stepper component
│       ├── Step.tsx             # Step child component
│       ├── StepperContext.tsx   # Context provider
│       ├── useStepper.ts        # Custom hook
│       ├── types.ts             # TypeScript interfaces
│       ├── Stepper.css          # Styles
│       ├── Step.css             # Styles
│       ├── index.ts             # Exports
│       └── __tests__/
│           └── Stepper.test.tsx # Unit tests
├── examples/
│   ├── UsageExample.tsx         # Complete usage example
│   └── UsageExample.css         # Example styles
└── App.tsx                      # Main app component
```

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

MIT

## Contributing

This is a demonstration project showcasing advanced React patterns and best practices for building industrial-grade component libraries.

