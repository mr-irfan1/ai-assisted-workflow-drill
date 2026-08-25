# AI-Assisted Workflow Drill

## Round Comparison

This project compares two AI-assisted implementation approaches: a vague prompt in Round 1 and a specification-driven workflow in Round 2.

### Round 1: Vague AI Approach

The first implementation focused mainly on producing a working Settings form from a broad request. The result was functional, but the implementation was relatively concentrated in `src/SettingsForm.jsx` and `src/SettingsForm.css`. Verification was primarily based on running the production build and inspecting the application manually. This approach provided less explicit guidance about validation architecture, accessibility, automated testing, and edge cases.

### Round 2: Specification-Driven Approach

Before implementation, the requirements were made explicit. The workflow required project inspection, a file-by-file implementation plan, reusable components, centralized validation, accessibility requirements, automated tests, linting, and a production build.

The implementation was reorganized into reusable components: `FormField`, `PasswordField`, and `SettingsForm`. Validation was moved into `src/utils/validation.js`, creating a single source of truth for required fields, email validation, password strength, and password confirmation. Vitest and Testing Library were added for automated verification.

### Correctness, Accessibility, and Edge Cases

Round 2 explicitly tested required fields, malformed email addresses, password strength, password mismatch, successful submission, reset behavior, duplicate-submission prevention, and independent password visibility controls. Accessibility was also treated as a requirement rather than an afterthought: fields use associated labels, validation errors use `aria-invalid` and `aria-describedby`, errors use `role="alert"`, password controls expose accessible state, and failed submission focuses the first invalid field.

### Verification and AI-Assisted Review

The Round 2 verification process ran installation, linting, automated tests, and the production build. The final result was 29/29 tests passing, zero lint problems, and a successful production build. During verification, issues were discovered and fixed, including a React hooks/refs lint problem and a test JSX-runtime issue that required test-specific Vite configuration.

The main lesson is that the specification-driven workflow required more planning before implementation, but it made correctness and review much more systematic. The Round 2 diff contains 16 changed files, with 5,197 insertions and 2,002 deletions, reflecting the additional testing, validation, component structure, and verification infrastructure.

## Conclusion

The vague approach was faster to start, while the specification-driven approach created stronger evidence that the feature behaved correctly. For future work, the preferred workflow is to inspect first, define requirements and edge cases, plan the implementation, implement in reusable pieces, and verify with automated tests, linting, build checks, and an accessibility review.
