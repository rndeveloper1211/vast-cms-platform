import {allowsRole, parseRole, type Product} from './roles';
import {
  AuthError,
  type ChallengeResponse,
  type Tokens,
} from './types';

function readString(
  body: Record<string, unknown>,
  ...keys: string[]
): string | undefined {
  for (const key of keys) {
    const value = body[key];

    if (typeof value === 'string' && value.trim()) {
      return value;
    }
  }

  return undefined;
}

function asRecord(body: unknown): Record<string, unknown> {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new AuthError('BAD_RESPONSE', 'Invalid server response.');
  }

  return body as Record<string, unknown>;
}

export function challengeOf(body: unknown): ChallengeResponse {
  const data = asRecord(body);

  const nonce = readString(data, 'Nonce', 'nonce');

  const requestHash = readString(
    data,
    'RequestHash',
    'requestHash',
  );

  const expiresUtc = readString(
    data,
    'ExpiresUtc',
    'expiresUtc',
  );

  if (!nonce || !requestHash || !expiresUtc) {
    throw new AuthError(
      'BAD_RESPONSE',
      'Invalid challenge response.',
    );
  }

  return {nonce, requestHash, expiresUtc};
}

export function tokensOf(body: unknown, product?: Product): Tokens {
  const data = asRecord(body);

  const accessToken = readString(
    data,
    'AccessToken',
    'accessToken',
    'Token',
    'token',
  );

  if (!accessToken) {
    throw new AuthError(
      'BAD_RESPONSE',
      'Access token is missing.',
    );
  }

  const roles = data.Roles ?? data.roles;
  const candidates = Array.isArray(roles) && roles.length ? roles : [data.Role ?? data.role];
  const role = candidates.map(parseRole).find(value => value && (!product || allowsRole(product, value)));
  if (!role) {
    throw new AuthError('UNSUPPORTED_ROLE', product
      ? 'This account cannot sign in to ' + product + '.'
      : 'Invalid or missing user role.');
  }

  return {
    accessToken,

    accessTokenExpiresUtc: readString(data, 'AccessTokenExpiresUtc', 'accessTokenExpiresUtc'),

    refreshToken: readString(
      data,
      'RefreshToken',
      'refreshToken',
    ),

    refreshTokenExpiresUtc: readString(data, 'RefreshTokenExpiresUtc', 'refreshTokenExpiresUtc'),

    name: readString(
      data,
      'Name',
      'name',
      'UserName',
      'userName',
    ),

    role,
  };
}
