import {allowsRole, type Product} from './roles';
import {authApi} from './authApi';
import {challengeOf, tokensOf} from './authParser';
import {normalizeAuthError} from './authError';

import {
  saveTokens,
  getTokens,
  clearTokens,
} from './tokenStorage';

import {
  getPublicKeyPem,
  signChallenge,
} from './deviceKey';

import {getNativeDeviceInfo} from './nativeDeviceInfo';

import {AuthError, type Tokens} from './types';
import {ApiError} from '../api/apiError';
import {logger} from '../utils/logger';

export {getTokens};

export async function login(
  userName: string,
  password: string,
  product: Product,
): Promise<Tokens> {
  let step = 'INITIALIZE';

  try {
    logger.info('AUTH', 'Login started');

    // =====================================
    // 1. DEVICE INFORMATION
    // =====================================

    step = 'DEVICE_INFO';

    const device = await getNativeDeviceInfo();

    if (!device.deviceId?.trim()) {
      throw new AuthError(
        'BAD_RESPONSE',
        'Device ID is unavailable.',
      );
    }

    logger.info('AUTH', 'Device information received');

    if (__DEV__) {
      console.log('[DEVICE DEBUG]', {
        deviceId: device.deviceId,
        manufacturer: device.manufacturer,
        model: device.model,
        deviceName: device.deviceName,
      });
    }

    // =====================================
    // 2. RSA PUBLIC KEY
    // =====================================

    step = 'PUBLIC_KEY';

    logger.info('AUTH', 'Getting RSA public key');

    const publicKeyPem = await getPublicKeyPem();

    logger.info('AUTH', 'Public key received');

    // =====================================
    // 3. REQUEST CHALLENGE
    // =====================================

    step = 'CHALLENGE_REQUEST';

    logger.info('AUTH', 'Requesting challenge');

    const challengeResponse = await authApi.getChallenge(
      device.deviceId,
    );

    logger.info('AUTH', 'Challenge response received');

    if (__DEV__) {
      console.log(
        '[AUTH] Challenge response fields:',
        Object.keys(challengeResponse ?? {}),
      );
    }

    // =====================================
    // 4. PARSE CHALLENGE
    // =====================================

    step = 'CHALLENGE_PARSE';

    const challenge = challengeOf(challengeResponse);

    logger.info('AUTH', 'Challenge parsed successfully');

    // =====================================
    // 5. VALIDATE EXPIRY
    // =====================================

    step = 'CHALLENGE_EXPIRY';

    const expiry = Date.parse(challenge.expiresUtc);

    if (
      !Number.isFinite(expiry) ||
      expiry <= Date.now()
    ) {
      throw new AuthError(
        'CHALLENGE_EXPIRED',
        'Login challenge expired. Please try again.',
      );
    }

    logger.info('AUTH', 'Challenge validated');

    // =====================================
    // 6. RSA SIGNATURE
    // =====================================

    step = 'RSA_SIGNATURE';

    logger.info('AUTH', 'Signing challenge');

    const signature = await signChallenge(
      'LOGIN',
      challenge.nonce,
      device.deviceId,
      challenge.requestHash,
    );

    logger.info('AUTH', 'Challenge signed successfully');

    // =====================================
    // 7. LOGIN API
    // =====================================

    step = 'LOGIN_REQUEST';

    logger.info('AUTH', 'Sending login request');

    const response = await authApi.login({
      UserName: userName.trim(),
      Password: password,
      DeviceId: device.deviceId,
      ChallengeNonce: challenge.nonce,
      RequestHash: challenge.requestHash,
      ChallengeSignature: signature,
      PublicKeyPem: publicKeyPem,
      DeviceName: device.deviceName,
      Platform: 'Android',
    });

    logger.info('AUTH', 'Login response received');

    if (__DEV__) {
      console.log(
        '[AUTH] Login response fields:',
        Object.keys(response ?? {}),
      );
    }

    // =====================================
    // 8. PARSE TOKENS
    // =====================================

    step = 'TOKEN_PARSE';

    const tokens = tokensOf(response, product);

    logger.info('AUTH', 'Tokens parsed successfully');

    step = 'SESSION_STORAGE';

    await saveTokens(tokens);

    logger.info('AUTH', 'Session saved successfully');
    logger.info('AUTH', 'Login successful');

    return tokens;
  } catch (error) {
    const authError = normalizeAuthError(error);

    if (__DEV__) {
      if (error instanceof ApiError) {
        console.log('[AUTH DEBUG]', {
          step,
          name: error.name,
          code: error.code,
          status: error.status,
          serverCode: error.serverCode,
          authCode: authError.code,
        });
      } else if (error instanceof AuthError) {
        console.log('[AUTH DEBUG]', {
          step,
          name: error.name,
          code: error.code,
        });
      } else if (error instanceof Error) {
        console.log('[AUTH DEBUG]', {
          step,
          name: error.name,
        });
      } else {
        console.log('[AUTH DEBUG]', {
          step,
          type: typeof error,
        });
      }
    }

    logger.error(
      'AUTH',
      `Login failed at ${step}: ${authError.code}`,
    );

    throw authError;
  }
}

// =====================================
// REFRESH TOKEN
// =====================================

export async function refresh(product: Product): Promise<Tokens> {
  let step = 'REFRESH_INITIALIZE';
  try {
    const saved = await getTokens();
    if (!saved?.refreshToken) {
      throw new AuthError('UNKNOWN', 'Refresh token is unavailable.');
    }

    if (!allowsRole(product, saved.role)) {
      throw new AuthError('UNSUPPORTED_ROLE', 'Sign in again with a supported account.');
    }
    step = 'REFRESH_DEVICE_INFO';
    const device = await getNativeDeviceInfo();
    const publicKeyPem = await getPublicKeyPem();

    step = 'REFRESH_CHALLENGE';
    const challenge = challengeOf(await authApi.getChallenge(device.deviceId));
    const expiry = Date.parse(challenge.expiresUtc);
    if (!Number.isFinite(expiry) || expiry <= Date.now()) {
      throw new AuthError('CHALLENGE_EXPIRED', 'Refresh challenge expired.');
    }

    step = 'REFRESH_SIGNATURE';
    const signature = await signChallenge('REFRESH', challenge.nonce, device.deviceId, challenge.requestHash);

    step = 'REFRESH_REQUEST';
    const tokens = tokensOf(await authApi.refresh({
      RefreshToken: saved.refreshToken,
      DeviceId: device.deviceId,
      ChallengeNonce: challenge.nonce,
      RequestHash: challenge.requestHash,
      ChallengeSignature: signature,
      PublicKeyPem: publicKeyPem,
      DeviceName: device.deviceName,
      Platform: 'Android',
    }), product);
    if (tokens.role !== saved.role) {
      throw new AuthError('UNSUPPORTED_ROLE', 'Account role changed. Sign in again.');
    }
    await saveTokens(tokens);
    logger.info('AUTH', 'Refresh successful');
    return tokens;
  } catch (error) {
    const authError = normalizeAuthError(error);
    if (authError.code === 'UNSUPPORTED_ROLE') await clearTokens();
    logger.error('AUTH', `Refresh failed at ${step}: ${authError.code}`);
    throw authError;
  }
}

// =====================================
// LOGOUT
// =====================================

export async function logout(): Promise<void> {
  await clearTokens();

  logger.info('AUTH', 'Logout successful');
}
