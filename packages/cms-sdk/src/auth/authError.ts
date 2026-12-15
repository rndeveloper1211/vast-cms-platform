import {AuthError} from './types';
import {normalizeApiError} from '../api/apiError';

export function normalizeAuthError(
  error: unknown,
): AuthError {
  // Preserve existing authentication errors.
  if (error instanceof AuthError) {
    return error;
  }

  const apiError = normalizeApiError(error);

  const status = apiError.status;
  const message = apiError.message.toLowerCase();

  // Network connection error.
  if (apiError.code === 'NETWORK_ERROR') {
    return new AuthError(
      'NETWORK',
      'Unable to connect to the server. Please check your internet connection.',
    );
  }

  // Request timeout.
  if (apiError.code === 'TIMEOUT') {
    return new AuthError(
      'NETWORK',
      'Request timed out. Please try again.',
    );
  }

  if (status === 401 && message.includes('challenge expired or already used')) {
    return new AuthError(
      'CHALLENGE_EXPIRED',
      'Login challenge expired or was already used. Please sign in again.',
    );
  }

  // Invalid login credentials.
  if (status === 401) {
    return new AuthError(
      'INVALID_CREDENTIALS',
      'Invalid username or password.',
    );
  }

  if (status === 423) {
    return new AuthError(
      'ACCOUNT_LOCKED',
      apiError.message || 'Account is locked.',
    );
  }

  // Forbidden / device security errors.
  if (status === 403) {
    // Device re-enrollment required.
    if (
      message.includes('re-enrolment') ||
      message.includes('re-enrollment') ||
      message.includes('reenrollment') ||
      message.includes('registered device key changed') ||
      apiError.serverCode === 'DEVICE_REENROLLMENT_REQUIRED'
    ) {
      return new AuthError(
        'DEVICE_REENROLLMENT_REQUIRED',
        'Your device registration needs to be renewed. Please contact your administrator.',
      );
    }

    // Device proof or signature verification failed.
    if (
      message.includes('device proof') ||
      message.includes('signature') ||
      message.includes('public key')
    ) {
      return new AuthError(
        'DEVICE_PROOF_FAILED',
        'Device verification failed. Please contact your administrator.',
      );
    }

    return new AuthError(
      'BAD_RESPONSE',
      'Access denied. Please contact your administrator.',
    );
  }

  // Invalid request.
  if (status === 400 || status === 422) {
    return new AuthError(
      'BAD_RESPONSE',
      'Invalid login request. Please try again.',
    );
  }

  // Too many requests.
  if (status === 429) {
    return new AuthError(
      'BAD_RESPONSE',
      'Too many login attempts. Please try again later.',
    );
  }

  // Server error.
  if (status && status >= 500) {
    return new AuthError(
      'BAD_RESPONSE',
      'Server is temporarily unavailable. Please try again later.',
    );
  }

  // Default error.
  return new AuthError(
    'BAD_RESPONSE',
    'Unable to complete login. Please try again.',
  );
}
