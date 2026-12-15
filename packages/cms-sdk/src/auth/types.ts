export type ChallengeResponse = {
  nonce: string;
  requestHash: string;
  expiresUtc: string;
};

export type Tokens = {
  accessToken: string;
  accessTokenExpiresUtc?: string;
  refreshToken?: string;
  refreshTokenExpiresUtc?: string;
  name?: string;
  role: import('./roles').AppRole;
};

export type AuthErrorCode =
  | 'NETWORK'
  | 'CHALLENGE_EXPIRED'
  | 'DEVICE_PROOF_FAILED'
  | 'DEVICE_REENROLLMENT_REQUIRED'
  | 'INVALID_CREDENTIALS'
  | 'ACCOUNT_LOCKED'
  | 'UNSUPPORTED_ROLE'
  | 'BAD_RESPONSE'
  | 'UNKNOWN';

export class AuthError extends Error {
  readonly code: AuthErrorCode;

  constructor(
    code: AuthErrorCode,
    message: string,
    options?: {cause?: unknown},
  ) {
    super(message);

    this.name = 'AuthError';
    this.code = code;

    if (options && 'cause' in options) {
      (this as Error & {cause?: unknown}).cause =
        options.cause;
    }
  }
}
