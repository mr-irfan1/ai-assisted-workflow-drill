# Project Rules

## 1. Form architecture
All React forms must use reusable field components where practical. Do not put repeated label, error-message, or accessibility markup directly into every form field.

## 2. Validation
Keep validation logic separate from UI components in a dedicated utility/module. Validation rules must be deterministic and testable independently from the form UI.

## 3. Accessibility
Every form control must have an associated label. Validation errors must be programmatically associated with their fields, and interactive controls must be keyboard accessible. Do not rely only on color to communicate errors.

## 4. Automated verification
Every non-trivial form feature must include automated tests covering required fields, invalid input, successful submission, reset behavior, and important edge cases. Run tests, lint, and the production build before considering the feature complete.

## 5. Scope control
Do not modify unrelated application files when implementing a feature. Inspect existing project conventions and reuse them before introducing new dependencies or patterns.
