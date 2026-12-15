import * as Keychain from 'react-native-keychain';

import {AUTH_TOKEN_SERVICE} from './config';
import {tokensOf} from './authParser';
import {AuthError, type Tokens} from './types';

export async function saveTokens(
  tokens: Tokens,
): Promise<void> {
  const result = await Keychain.setGenericPassword(
    'session',
    JSON.stringify(tokens),
    {
      service: AUTH_TOKEN_SERVICE,
    },
  );

  if (!result) {
    throw new AuthError(
      'UNKNOWN',
      'Unable to save session securely.',
    );
  }
}

export async function getTokens(): Promise<Tokens | null> {
  const saved = await Keychain.getGenericPassword({
    service: AUTH_TOKEN_SERVICE,
  });

  if (!saved) {
    return null;
  }

  try {
    return tokensOf(JSON.parse(saved.password));
  } catch {
    await clearTokens();

    return null;
  }
}

export async function clearTokens(): Promise<void> {
  await Keychain.resetGenericPassword({
    service: AUTH_TOKEN_SERVICE,
  });
}