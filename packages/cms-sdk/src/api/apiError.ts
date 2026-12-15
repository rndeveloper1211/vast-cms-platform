import axios from 'axios';

import type {
  ApiErrorCode,
  ApiErrorResponse,
} from './apiTypes';

export class ApiError extends Error {
  constructor(
    public readonly code: ApiErrorCode,
    message: string,
    public readonly status?: number,
    public readonly serverCode?: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

function getErrorCode(status?: number): ApiErrorCode {
  switch (status) {
    case 400:
      return 'BAD_REQUEST';

    case 401:
      return 'UNAUTHORIZED';

    case 403:
      return 'FORBIDDEN';

    case 404:
      return 'NOT_FOUND';

    case 408:
      return 'TIMEOUT';

    case 409:
      return 'CONFLICT';

    case 422:
      return 'VALIDATION_ERROR';

    case 429:
      return 'RATE_LIMIT';

    default:
      return status && status >= 500
        ? 'SERVER_ERROR'
        : 'UNKNOWN_ERROR';
  }
}

export function normalizeApiError(
  error: unknown,
): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    if (
      error.code === 'ECONNABORTED' ||
      error.code === 'ETIMEDOUT'
    ) {
      return new ApiError(
        'TIMEOUT',
        'Request timed out. Please try again.',
      );
    }

    if (!error.response) {
      return new ApiError(
        'NETWORK_ERROR',
        'Unable to connect to the server.',
      );
    }

    const status = error.response.status;
    const data = error.response.data;

    const serverMessage =
      data?.message ?? data?.Message;

    const message =
      typeof serverMessage === 'string'
        ? serverMessage
        : 'Request failed. Please try again.';

    return new ApiError(
      getErrorCode(status),
      message,
      status,
      typeof data?.code === 'string'
        ? data.code
        : undefined,
    );
  }

  return new ApiError(
    'UNKNOWN_ERROR',
    'Something went wrong. Please try again.',
  );
}

export function apiErrorMessage(
  error: unknown,
  fallback = 'Something went wrong.',
): string {
  if (error instanceof Error && error.message) {
    if (!axios.isAxiosError(error)) {
      return error.message;
    }
  }

  if (axios.isAxiosError(error)) {
    return normalizeApiError(error).message;
  }

  return fallback;
}