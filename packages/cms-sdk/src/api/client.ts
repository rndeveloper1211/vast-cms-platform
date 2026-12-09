import axios, {type AxiosAdapter, type AxiosInstance} from 'axios';

export type Role = 'Distributor' | 'RCE';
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

const NATIVE_BASE_URL = 'http://native.vastwebindia.com/';

type ApiOptions = {
  baseURL: string;
  getAccessToken?: () => string | undefined | Promise<string | undefined>;
};

function endpoints(http: AxiosInstance) {
  return {
    signIn: async (mobile: string, password: string, location: LoginLocation) =>
      (await http.post<Session>('/auth/sign-in', {mobile, password, ...location})).data,
    requestAccess: async (request: AccessRequest) =>
      (await http.post<{reference: string}>('/access-requests', request)).data,
    snapshot: async () => (await http.get<Snapshot>('/cms/snapshot')).data,
    recordCollection: async (id: string) =>
      (await http.post<Snapshot>('/cms/collections/' + encodeURIComponent(id) + '/record')).data,
    submitHandover: async (collectionIds: string[], expectedAmount?: number) =>
      (await http.post<Snapshot>('/cms/handovers', {collectionIds, expectedAmount})).data,
    reconcile: async (id: string) =>
      (await http.post<Snapshot>('/cms/handovers/' + encodeURIComponent(id) + '/reconcile')).data,
  };
}

export type CmsApi = ReturnType<typeof endpoints>;

function createClient({baseURL, getAccessToken}: ApiOptions, adapter?: AxiosAdapter): CmsApi {
  if (!/^https:\/\/[^/\s?#]+(?:\/[^\s?#]*)?$/i.test(baseURL) || /^https:\/\/[^/]*@/i.test(baseURL)) {
    throw new Error('CMS requires an HTTPS base URL.');
  }
  const http = axios.create({baseURL, timeout: 15000, allowAbsoluteUrls: false, adapter});
  http.interceptors.request.use(async config => {
    const token = await getAccessToken?.();
    if (token) {
      config.headers.set('Authorization', 'Bearer ' + token);
    }
    return config;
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

export async function checkAndroidCurrentVersion(vsNo = 1): Promise<unknown> {
  return (await axios.get('Common/api/data/Check_Android_Current_Version', {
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
  return fallback;
}

export function classifyHandoverError(error: unknown): 'review' | 'uncertain' | 'retry' {
  const status = axios.isAxiosError(error) ? error.response?.status : undefined;
  if (status === 400 || status === 409 || status === 422) return 'review';
  if (!status || status === 408 || status >= 500) return 'uncertain';
  return 'retry';
}
