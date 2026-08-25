import { describe, it, expect } from 'vitest'
import {
  PASSWORD_MIN_LENGTH,
  validateConfirmPassword,
  validateDisplayName,
  validateEmail,
  validateNewPassword,
  validateSettings,
} from './validation'

describe('validateDisplayName', () => {
  it('requires a non-empty value', () => {
    expect(validateDisplayName('')).toMatch(/required/i)
    expect(validateDisplayName('   ')).toMatch(/required/i)
  })

  it('accepts a real name', () => {
    expect(validateDisplayName('Mohammad Irfan')).toBeNull()
  })
})

describe('validateEmail', () => {
  it('requires a value', () => {
    expect(validateEmail('')).toMatch(/required/i)
  })

  it('rejects malformed addresses', () => {
    for (const bad of ['hello', 'hello@', '@example.com', 'a@b', 'a b@c.com']) {
      expect(validateEmail(bad)).toMatch(/valid email/i)
    }
  })

  it('accepts a well-formed address', () => {
    expect(validateEmail('irfan@example.com')).toBeNull()
  })
})

describe('validateNewPassword', () => {
  it('requires a value', () => {
    expect(validateNewPassword('')).toMatch(/required/i)
  })

  it('rejects passwords shorter than the minimum length', () => {
    expect(validateNewPassword('abc')).toMatch(
      new RegExp(`${PASSWORD_MIN_LENGTH} characters`),
    )
  })

  it('requires both a letter and a number', () => {
    expect(validateNewPassword('abcdefgh')).toMatch(/letter and one number/i)
    expect(validateNewPassword('12345678')).toMatch(/letter and one number/i)
  })

  it('accepts a password meeting the strength rule', () => {
    expect(validateNewPassword('Password123')).toBeNull()
  })
})

describe('validateConfirmPassword', () => {
  it('requires a value', () => {
    expect(validateConfirmPassword('', 'Password123')).toMatch(/confirm/i)
  })

  it('flags a mismatch', () => {
    expect(validateConfirmPassword('xyz', 'Password123')).toMatch(
      /do not match/i,
    )
  })

  it('passes when the values match', () => {
    expect(validateConfirmPassword('Password123', 'Password123')).toBeNull()
  })
})

describe('validateSettings', () => {
  it('reports the first invalid field in top-to-bottom order', () => {
    const { isValid, errors, firstInvalidField } = validateSettings({
      displayName: '',
      email: 'hello',
      bio: '',
      newPassword: 'abc',
      confirmPassword: 'xyz',
    })

    expect(isValid).toBe(false)
    expect(firstInvalidField).toBe('displayName')
    expect(errors.displayName).toBeTruthy()
    expect(errors.email).toBeTruthy()
    expect(errors.newPassword).toBeTruthy()
    expect(errors.confirmPassword).toBeTruthy()
    // Bio is optional, so it never appears in the error map.
    expect(errors.bio).toBeUndefined()
  })

  it('is valid when every rule passes', () => {
    const { isValid, errors, firstInvalidField } = validateSettings({
      displayName: 'Mohammad Irfan',
      email: 'irfan@example.com',
      bio: 'Learning AI-assisted development',
      newPassword: 'Password123',
      confirmPassword: 'Password123',
    })

    expect(isValid).toBe(true)
    expect(firstInvalidField).toBeNull()
    expect(errors).toEqual({})
  })

  it('points focus at email when only email is invalid', () => {
    const { firstInvalidField } = validateSettings({
      displayName: 'Valid Name',
      email: 'nope',
      bio: '',
      newPassword: 'Password123',
      confirmPassword: 'Password123',
    })
    expect(firstInvalidField).toBe('email')
  })
})
