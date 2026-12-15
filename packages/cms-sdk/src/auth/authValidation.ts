export function isValidPhone(value: string): boolean {
  return /^\d{10}$/.test(value.trim());
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
    value.trim(),
  );
}

export function validateLogin(
  username: string,
  password: string,
): string | null {
  if (!username.trim()) {
    return 'Enter your phone number or email.';
  }

  if (!isValidPhone(username) && !isValidEmail(username)) {
    return 'Enter a valid phone number or email.';
  }

  if (!password) {
    return 'Enter your password.';
  }

  return null;
}