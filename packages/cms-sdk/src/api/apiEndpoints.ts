export const ENDPOINTS = {
  AUTH: {
    CHALLENGE: '/api/mobile-security/challenge',
    LOGIN: '/api/mobile-security/login',
    REFRESH: '/api/mobile-security/refresh',
  },

  CMS: {
    REQUEST_ACCESS: '/access-requests',

    SNAPSHOT: '/cms/snapshot',

    RECORD_COLLECTION: (id: string) =>
      `/cms/collections/${encodeURIComponent(id)}/record`,

    HANDOVERS: '/cms/handovers',

    RECONCILE: (id: string) =>
      `/cms/handovers/${encodeURIComponent(id)}/reconcile`,
  },
} as const;
