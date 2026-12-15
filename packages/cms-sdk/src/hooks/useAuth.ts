import {allowsRole} from '../auth/roles';
import {useCallback} from 'react';

import {selectIsRce, useCms, useRuntime} from '../debug/state';

import {
  getTokens,
  refresh as refreshTokens,
  logout as authLogout,
} from '../auth/authService';

import {logger} from '../utils/logger';

export function useAuth() {
  const runtime = useRuntime();

  const isRce = useCms(selectIsRce);
  const session = useCms(state => state.session);

  const restoreSession = useCallback(async (): Promise<boolean> => {
    try {
      const tokens = await getTokens();

      if (!tokens || !allowsRole(runtime.product, tokens.role)) {
        if (tokens) await authLogout();
        return false;
      }

      const activeTokens = tokens.accessTokenExpiresUtc && Date.parse(tokens.accessTokenExpiresUtc) <= Date.now()
        ? await refreshTokens(runtime.product)
        : tokens;
      const role = activeTokens.role;

      runtime.signIn({
        name: activeTokens.name ?? 'User',
        role,
        accessToken: activeTokens.accessToken,
      });

      logger.info('AUTH', 'Session restored');

      return true;
    } catch {
      logger.error('AUTH', 'Session restore failed');

      return false;
    }
  }, [runtime]);

  const logout = useCallback(async (): Promise<void> => {
    await authLogout();

    runtime.signOut();
  }, [runtime]);

  return {
    session,
    user: session,
    isAuthenticated: Boolean(session),
    isRce,
    role: session?.role ?? null,
    restoreSession,
    logout,
  };
}
