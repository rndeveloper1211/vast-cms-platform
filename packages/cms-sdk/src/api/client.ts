import {attachApiLogging} from './apiLogging';
import axios, {type AxiosAdapter, type AxiosInstance} from 'axios';

export type Role = import('../auth/roles').AppRole | 'RCE';
export type Session = {name: string; role: Role; accessToken: string};
export type LoginLocation = {latitude: number; longitude: number; accuracyMeters: number};
export type Status = 'Pending' | 'Collected' | 'Handed over' | 'Reconciled';
export type Collection = {id: string; merchant: string; amount: number; status: Status; latitude?: number; longitude?: number; address?: string};
export type Handover = {id: string; collectionIds: string[]; amount: number; status: 'Pending' | 'Reconciled'; date: string};
export type LedgerEntry = {id: string; title: string; amount: number; date: string};
export type ActivityItem = {id: string; title: string; detail: string; status: Status; date: string};
export type Snapshot = {
  walletBalance: number;
  today: {assigned: number; collectedCount: number; collected: number; pending: number; reconciled: number};
  collections: Collection[];
  handovers: Handover[];
  ledger: LedgerEntry[];
  activity: ActivityItem[];
  team: {id: string; name: string; assigned: number}[];
};
export type AccessRequest = {fullName: string; mobile: string; organizationCode: string; role: Role};

const NATIVE_BASE_URL = 'http://vastcms.vastwebindia.com/';

type ApiOptions = {
  baseURL: string;
  getAccessToken?: () => string | undefined | Promise<string | undefined>;
  refreshAccessToken?: () => Promise<string | null | undefined>;
};

function endpoints(http: AxiosInstance) {
  return {
    signIn: async (mobile: string, password: string, location: LoginLocation) =>
      (await http.post<Session>('/auth/sign-in', {mobile, password, ...location})).data,
    requestAccess: async (request: AccessRequest) =>
      (await http.post<{reference: string}>('/access-requests', request)).data,
    snapshot: async () => {
      const {data} = await http.get<Snapshot>('/cms/snapshot', {headers: {Accept: 'application/json'}});
      if (!data || typeof data !== 'object' || Array.isArray(data)) {
        throw new Error('Wallet and activity data are unavailable.');
      }
      return data;
    },
    recordCollection: async (id: string) =>
      (await http.post<Snapshot>('/cms/collections/' + encodeURIComponent(id) + '/record')).data,
    submitHandover: async (collectionIds: string[], expectedAmount?: number) =>
      (await http.post<Snapshot>('/cms/handovers', {collectionIds, expectedAmount})).data,
    reconcile: async (id: string) =>
      (await http.post<Snapshot>('/cms/handovers/' + encodeURIComponent(id) + '/reconcile')).data,
  };
}

export type CmsApi = ReturnType<typeof endpoints>;

function createClient(
  {baseURL, getAccessToken, refreshAccessToken}: ApiOptions,
  adapter?: AxiosAdapter,
): CmsApi {
  const normalizedURL = baseURL.replace(/\/+$/, '');

  const isHttps =
    /^https:\/\/[^/\s?#]+(?:\/[^\s?#]*)?$/i.test(
      normalizedURL,
    );

  const isDebugHttp =
    __DEV__ &&
    normalizedURL === 'http://vastcms.vastbazaar.com';

  if (
    (!isHttps && !isDebugHttp) ||
    /^https?:\/\/[^/]*@/i.test(normalizedURL)
  ) {
    throw new Error(
      'CMS requires HTTPS. HTTP is allowed only for development.',
    );
  }

  const http = axios.create({
    baseURL: normalizedURL,
    timeout: 15000,
    allowAbsoluteUrls: false,
    adapter,
  });

  attachApiLogging(http);
  let refreshPromise: Promise<string | null | undefined> | null = null;
  http.interceptors.request.use(async config => {
    const token = await getAccessToken?.();

    if (token) {
      config.headers.set(
        'Authorization',
        `Bearer ${token}`,
      );
    }

    return config;
  });

  http.interceptors.response.use(undefined, async error => {
    const status = error?.response?.status;
    const config = error?.config as (typeof error.config & {_authRetry?: boolean}) | undefined;
    if (status === 401 && refreshAccessToken && config && !config._authRetry) {
      config._authRetry = true;
      try {
        refreshPromise ??= refreshAccessToken().finally(() => { refreshPromise = null; });
        const token = await refreshPromise;
        if (token) {
          if (config.headers?.set) config.headers.set('Authorization', `Bearer ${token}`);
          else config.headers = {...config.headers, Authorization: `Bearer ${token}`} as typeof config.headers;
          return http.request(config);
        }
      } catch {
        // Return the original error when refresh fails.
      }
    }
    return Promise.reject(error);
  });

  return endpoints(http);
}

export function createCmsApi(options: ApiOptions): CmsApi {
  return createClient(options);
}

export function createDebugCmsApi(options: ApiOptions, adapter: AxiosAdapter): CmsApi {
  if (!__DEV__) {
    throw new Error('Debug CMS transport requires a development bundle.');
  }
  return createClient(options, adapter);
}

export function createDemoCmsApi(options: ApiOptions, adapter: AxiosAdapter): CmsApi {
  return createClient(options, adapter);
}

const versionClient = axios.create();
attachApiLogging(versionClient);

export async function checkAndroidCurrentVersion(vsNo = 1): Promise<unknown> {
  return (await versionClient.get('Common/api/data/Check_Android_Current_Version', {
    baseURL: NATIVE_BASE_URL,
    params: {vs_no: vsNo},
    timeout: 15000,
  })).data;
}

export function apiErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<{message?: string}>(error)) {
    const message = error.response?.data?.message;
    return typeof message === 'string' ? message : fallback;
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

export function classifyHandoverError(error: unknown): 'review' | 'uncertain' | 'retry' {
  const status = axios.isAxiosError(error) ? error.response?.status : undefined;
  if (status === 400 || status === 409 || status === 422) return 'review';
  if (!status || status === 408 || status >= 500) return 'uncertain';
  return 'retry';
}
