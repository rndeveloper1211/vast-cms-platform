import axios, {type AxiosInstance, type AxiosRequestConfig} from 'axios';

const sensitive = /password|token|authorization|cookie|secret|signature|privatekey|nonce|requesthash|otp|aadh?aar|aadhar|pan(no|number)?$/i;

function forLog(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(forLog);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) =>
      [key, sensitive.test(key) ? '[REDACTED]' : forLog(item)]));
  }
  return value;
}

function bodyForLog(value: unknown): unknown {
  if (typeof value !== 'string') return forLog(value);
  try { return forLog(JSON.parse(value)); } catch { return '[TEXT BODY]'; }
}

export function attachApiLogging(http: AxiosInstance) {
  if (!__DEV__) return;

  function loggedBody(config: AxiosRequestConfig | undefined, data: unknown) {
    const path = config?.url?.split('?')[0];
    return path?.endsWith('/api/ce/profile') && data != null ? '[REDACTED]' : bodyForLog(data) ?? null;
  }

  function rawProfileResponse(config: AxiosRequestConfig | undefined, data: unknown) {
    const path = config?.url?.split('?')[0];
    return path?.endsWith('/api/ce/profile') ? data : loggedBody(config, data);
  }

  function requestInfo(config: AxiosRequestConfig) {
    const url = new URL(http.getUri(config));
    const keys = Array.from(url.searchParams.keys());
    for (const key of keys) {
      if (sensitive.test(key)) url.searchParams.set(key, '[REDACTED]');
    }
    return {method: config.method?.toUpperCase(), url: url.toString()};
  }

  function print(event: string, record: object) {
    console.log('[API ' + event + '] ' + JSON.stringify(record, null, 2));
  }

  http.interceptors.request.use(config => {
    print('REQUEST', {...requestInfo(config), headers: forLog(config.headers.toJSON()),
      body: loggedBody(config, config.data)});
    return config;
  });

  http.interceptors.response.use(response => {
    print('RESPONSE', {...requestInfo(response.config), status: response.status,
      headers: forLog(response.headers), body: rawProfileResponse(response.config, response.data)});
    return response;
  }, (error: unknown) => {
    if (axios.isAxiosError(error)) {
      print('ERROR', {...(error.config && requestInfo(error.config)), code: error.code,
        message: error.message, status: error.response?.status ?? null,
        headers: forLog(error.response?.headers) ?? null, body: loggedBody(error.config, error.response?.data)});
    }
    return Promise.reject(error);
  });
}
