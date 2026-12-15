import axios from 'axios';
import {attachApiLogging} from './apiLogging';

import {API_CONFIG} from './apiConfig';
import {ApiError, normalizeApiError} from './apiError';

import type {
  ApiClientOptions,
  ApiRequestConfig,
} from './apiTypes';

export function createApiClient({
  baseURL = API_CONFIG.BASE_URL,
  timeout = API_CONFIG.TIMEOUT,
  getAccessToken,
  refreshAccessToken,
  adapter,
}: ApiClientOptions = {}) {
  const normalizedURL = baseURL.replace(/\/+$/, '');

  const url = new URL(normalizedURL);

  if (url.username || url.password) {
    throw new Error('Invalid API base URL.');
  }

  const isDebugHttp =
    __DEV__ &&
    normalizedURL === 'http://vastcms.vastbazaar.com';

  if (url.protocol !== 'https:' && !isDebugHttp) {
    throw new Error('API requires HTTPS.');
  }

  if (adapter && !__DEV__) {
    throw new Error(
      'Custom API adapters are disabled in release.',
    );
  }

  const http = axios.create({
    baseURL: normalizedURL,
    timeout,
    adapter,
    allowAbsoluteUrls: false,
    headers: {
      ...API_CONFIG.HEADERS,
    },
  });

  attachApiLogging(http);
  let refreshPromise: Promise<string | null | undefined> | null = null;

  // =====================================
  // REQUEST INTERCEPTOR
  // =====================================

  http.interceptors.request.use(async config => {
    if (config.baseURL !== normalizedURL) {
      throw new ApiError(
        'BAD_REQUEST',
        'API base URL override is not allowed.',
      );
    }

    if (
      !config.url ||
      !config.url.startsWith('/') ||
      config.url.startsWith('//') ||
      config.url.includes('\\')
    ) {
      throw new ApiError(
        'BAD_REQUEST',
        'Invalid API endpoint.',
      );
    }

    const requestAdapter = config.adapter;
    const defaultAdapter = http.defaults.adapter;

    const sameAdapter =
      requestAdapter === defaultAdapter ||
      (
        Array.isArray(requestAdapter) &&
        Array.isArray(defaultAdapter) &&
        requestAdapter.length === defaultAdapter.length &&
        requestAdapter.every(
          (item, index) => item === defaultAdapter[index],
        )
      );

    if (!sameAdapter) {
      throw new ApiError(
        'BAD_REQUEST',
        'API adapter override is not allowed.',
      );
    }

    const token = await getAccessToken?.();

    if (token) {
      config.headers.set(
        'Authorization',
        `Bearer ${token}`,
      );
    }

    return config;
  });

  // =====================================
  // RESPONSE INTERCEPTOR
  // =====================================

  http.interceptors.response.use(undefined, async error => {
    const normalized = normalizeApiError(error);
    const config = error?.config as (typeof error.config & {_authRetry?: boolean}) | undefined;
    const status = error?.response?.status ?? normalized.status;

    if (status === 401 && refreshAccessToken && config && !config._authRetry) {
      config._authRetry = true;
      try {
        if (__DEV__) console.log('[AUTH] Access token expired; refreshing token');
        refreshPromise ??= refreshAccessToken().finally(() => { refreshPromise = null; });
        const token = await refreshPromise;
        if (token) {
          if (config.headers?.set) {
            config.headers.set('Authorization', `Bearer ${token}`);
          } else {
            config.headers = {...config.headers, Authorization: `Bearer ${token}`} as typeof config.headers;
          }
          if (__DEV__) console.log('[AUTH] Retrying request with refreshed access token');
          return http.request(config);
        }
      } catch {
        // Return the original normalized 401 when refresh fails.
      }
    }

    return Promise.reject(normalized);
  });

  // =====================================
  // COMMON API METHODS
  // =====================================

  return {
    get: async <T>(
      endpoint: string,
      config?: ApiRequestConfig,
    ): Promise<T> => {
      const response = await http.get<T>(
        endpoint,
        config,
      );

      return response.data;
    },

    post: async <T>(
      endpoint: string,
      data?: unknown,
      config?: ApiRequestConfig,
    ): Promise<T> => {
      const response = await http.post<T>(
        endpoint,
        data,
        config,
      );

      return response.data;
    },

    put: async <T>(
      endpoint: string,
      data?: unknown,
      config?: ApiRequestConfig,
    ): Promise<T> => {
      const response = await http.put<T>(
        endpoint,
        data,
        config,
      );

      return response.data;
    },

    patch: async <T>(
      endpoint: string,
      data?: unknown,
      config?: ApiRequestConfig,
    ): Promise<T> => {
      const response = await http.patch<T>(
        endpoint,
        data,
        config,
      );

      return response.data;
    },

    delete: async <T>(
      endpoint: string,
      config?: ApiRequestConfig,
    ): Promise<T> => {
      const response = await http.delete<T>(
        endpoint,
        config,
      );

      return response.data;
    },
  };
}

export type ApiClient = ReturnType<typeof createApiClient>;
