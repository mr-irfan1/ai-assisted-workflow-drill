// Vitest setup: extends expect with jest-dom matchers (toBeInvalid,
// toHaveAccessibleName, toHaveFocus, …) and clears the DOM between tests.
import '@testing-library/jest-dom/vitest'
import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'

afterEach(() => {
  cleanup()
})
