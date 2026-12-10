const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateEmail(email) {
  const value = email.trim()

  if (!value) return 'Enter your email address.'
  if (!emailPattern.test(value)) return 'Enter a valid email address.'
  return ''
}

export function validatePassword(password) {
  if (!password) return 'Enter your password.'
  if (password.length < 8) return 'Use at least 8 characters.'
  return ''
}

export function validateFullName(fullName) {
  const value = fullName.trim()

  if (!value) return 'Enter your name.'
  if (value.length < 2) return 'Name must be at least 2 characters.'
  if (value.length > 100) return 'Name must be 100 characters or fewer.'
  return ''
}
