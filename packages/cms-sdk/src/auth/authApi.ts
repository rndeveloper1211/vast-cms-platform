import {createApiClient, ENDPOINTS} from '../api';

export type LoginPayload = {
  UserName: string;
  Password: string;
  DeviceId: string;
  ChallengeNonce: string;
  RequestHash: string;
  ChallengeSignature: string;
  PublicKeyPem: string;
  DeviceName: string;
  Platform: 'Android';
};

export type RefreshPayload = Omit<LoginPayload, 'UserName' | 'Password'> & {
  RefreshToken: string;
};

const api = createApiClient();

export const authApi = {
  getChallenge: (deviceId: string) =>
    api.get<Record<string, unknown>>(
      ENDPOINTS.AUTH.CHALLENGE,
      {
        params: {deviceId},
      },
    ),

  login: (payload: LoginPayload) =>
    api.post<Record<string, unknown>>(
      ENDPOINTS.AUTH.LOGIN,
      payload,
    ),

  refresh: (payload: RefreshPayload) =>
    api.post<Record<string, unknown>>(
      ENDPOINTS.AUTH.REFRESH,
      payload,
    ),
};
