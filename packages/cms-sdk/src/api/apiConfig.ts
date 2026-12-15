export const API_CONFIG = {
  BASE_URL: __DEV__
    ? 'http://vastcms.vastbazaar.com'
    : 'https://vastcms.vastbazaar.com',

  TIMEOUT: 15000,

  HEADERS: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
} as const;