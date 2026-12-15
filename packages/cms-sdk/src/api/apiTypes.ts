import type {
  AxiosAdapter,
  AxiosRequestConfig,
} from 'axios';

export type AccessTokenProvider = () =>
  | string
  | null
  | undefined
  | Promise<string | null | undefined>;

export type ApiClientOptions = {
  baseURL?: string;
  timeout?: number;
  getAccessToken?: AccessTokenProvider;
  refreshAccessToken?: () => Promise<string | null | undefined>;
  adapter?: AxiosAdapter;
};

export type ApiRequestConfig = AxiosRequestConfig;

export type ApiErrorCode =
  | 'NETWORK_ERROR'
  | 'TIMEOUT'
  | 'BAD_REQUEST'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'VALIDATION_ERROR'
  | 'RATE_LIMIT'
  | 'SERVER_ERROR'
  | 'UNKNOWN_ERROR';

export type ApiErrorResponse = {
  message?: string;
  Message?: string;
  code?: string;
};
