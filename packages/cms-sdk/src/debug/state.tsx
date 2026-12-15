import {AuthError} from '../auth/types';
import {allowsRole, type Product} from '../auth/roles';
import React, {createContext, useContext, useState, type ReactNode} from 'react';
import {configureStore, createSlice, type PayloadAction} from '@reduxjs/toolkit';
import {Provider, useSelector} from 'react-redux';
import {createMMKV} from 'react-native-mmkv';
import {apiErrorMessage, createCmsApi, type Session, type Snapshot} from '../api/client';
import {createCeApi, type CeProfileStatus} from '../api/ceApi';
import {CMS_BASE_URL} from '../auth/config';
import {CmsThemeProvider} from '../theme/context';
import {parseThemeId, type ThemeId} from '../theme/colors';
import {createMockCms, type FixtureMode} from './mock';
import {refresh as refreshAuthTokens} from '../auth/authService';

type CmsState = {
  session: Session | null;
  theme: ThemeId;
  phase: 'idle' | 'loading' | 'ready' | 'error';
  snapshot: Snapshot | null;
  error: string;
  fixture: FixtureMode;
  ceProfileStatus: CeProfileStatus | null;
  ceApprovalUnacknowledged: boolean;
};

function createRuntime(product: Product, namespace: string, demoData: boolean) {
  const preferences = createMMKV({id: namespace});
  const initialState: CmsState = {
    session: null,
    theme: parseThemeId(preferences.getString('theme')),
    phase: 'idle',
    snapshot: null,
    error: '',
    fixture: 'Standard',
    ceProfileStatus: null,
    ceApprovalUnacknowledged: false,
  };

  const slice = createSlice({
    name: 'cms',
    initialState,
    reducers: {
      signedIn(state, {payload}: PayloadAction<Session>) {
        state.session = payload;
        state.ceProfileStatus = null;
        state.ceApprovalUnacknowledged = false;
      },
      sessionRefreshed(state, {payload}: PayloadAction<Session>) {
        state.session = payload;
      },
      signedOut(state) {
        state.session = null;
        state.phase = 'idle';
        state.snapshot = null;
        state.ceProfileStatus = null;
        state.ceApprovalUnacknowledged = false;
        state.error = '';
      },
      themeChanged(state, {payload}: PayloadAction<ThemeId>) {
        state.theme = payload;
      },
      loading(state) {
        state.phase = 'loading';
        state.error = '';
      },
      loaded(state, {payload}: PayloadAction<Snapshot>) {
        state.phase = 'ready';
        state.snapshot = payload;
        state.error = '';
      },
      failed(state, {payload}: PayloadAction<string>) {
        state.phase = 'error';
        state.error = payload;
      },
      fixtureChanged(state, {payload}: PayloadAction<FixtureMode>) {
        state.fixture = payload;
      },
      ceProfileStatusLoaded(state, {payload}: PayloadAction<{status: CeProfileStatus; showApproval: boolean}>) {
        state.ceProfileStatus = payload.status;
        state.ceApprovalUnacknowledged = payload.showApproval;
      },
      ceApprovalAcknowledged(state) {
        state.ceApprovalUnacknowledged = false;
      },
    },
  });

  const store = configureStore({reducer: slice.reducer});
  const {dispatch, getState} = store;
  const {actions} = slice;
  const getAccessToken = () => getState().session?.accessToken;
  let refreshPromise: Promise<string | null | undefined> | null = null;
  const refreshAccessToken = async () => {
    const session = getState().session;
    refreshPromise ??= refreshAuthTokens(product).then(tokens => {
      if (__DEV__) console.log('[AUTH] Refresh token accepted; access token updated');
      if (session && getState().session === session) {
        dispatch(actions.sessionRefreshed({
          ...session,
          accessToken: tokens.accessToken,
          name: tokens.name ?? session.name,
        }));
      }
      return tokens.accessToken;
    }).catch(error => {
      if (error instanceof AuthError && error.code === 'UNSUPPORTED_ROLE' && getState().session === session) {
        dispatch(actions.signedOut());
      }
      throw error;
    }).finally(() => { refreshPromise = null; });
    return refreshPromise;
  };
  const mock = demoData ? createMockCms(getAccessToken) : undefined;
  const api = mock?.api ?? createCmsApi({baseURL: CMS_BASE_URL, getAccessToken, refreshAccessToken});
  const ceApi = createCeApi(getAccessToken, refreshAccessToken);
  mock?.configure('Standard');
  let snapshotVersion = 0;
  let ceStatusRequest: Promise<void> | undefined;

  function refreshCeProfileStatus(reload = false): Promise<void> {
    if (getState().session?.role !== 'CE') return Promise.resolve();
    if (ceStatusRequest && !reload) return ceStatusRequest;

    const request = ceApi.getProfileStatus().then(status => {
      if (ceStatusRequest !== request) return;

      const hasProfile = status.success && Number.isSafeInteger(status.CEId) && status.CEId > 0;
      const key = `ce.profile.${status.CEId}`;
      if (hasProfile) {
        preferences.set(`${key}.status`, JSON.stringify({ApprovalStatus: status.ApprovalStatus, Status: status.Status}));
      }
      const showApproval = hasProfile && status.ApprovalStatus?.trim().toLowerCase() === 'approved'
        && !preferences.getBoolean(`${key}.approvalAcknowledged`);
      dispatch(actions.ceProfileStatusLoaded({status, showApproval}));
    }).finally(() => {
      if (ceStatusRequest === request) ceStatusRequest = undefined;
    });

    ceStatusRequest = request;
    return request;
  }

  function acceptSnapshot(token: string, data: Snapshot) {
    if (getState().session?.accessToken === token) {
      ++snapshotVersion;
      dispatch(actions.loaded(data));
    }
  }

  async function refresh() {
    const token = getState().session?.accessToken;
    if (!token || getState().phase === 'loading') {
      return;
    }
    const version = ++snapshotVersion;
    dispatch(actions.loading());
    try {
      const data = await api.snapshot();
      if (snapshotVersion === version) {
        acceptSnapshot(token, data);
      }
    } catch (error) {
      if (getState().session?.accessToken === token && snapshotVersion === version) {
        dispatch(actions.failed(apiErrorMessage(error, 'Could not load CMS data.')));
      }
    }
  }

  return {
    product,
    store,
    api,
    ceApi,
    demoMode: false,
    demoData,
    refresh,
    refreshCeProfileStatus,
    acceptSnapshot,
    signIn(session: Session) {
      if (!allowsRole(product, session.role)) throw new Error('Unsupported account role.');
      if (mock) mock.authorize(session.accessToken, session.role);
      ceStatusRequest = undefined;
      dispatch(actions.signedIn(session));
    },
    signOut() {
      mock?.revoke(getState().session?.accessToken ?? '');
      ++snapshotVersion;
      ceStatusRequest = undefined;
      dispatch(actions.signedOut());
    },
    setTheme(theme: ThemeId) {
      preferences.set('theme', theme);
      dispatch(actions.themeChanged(theme));
    },
    setFixture(fixture: FixtureMode) {
      if (!mock) return;
      mock.configure(fixture);
      dispatch(actions.fixtureChanged(fixture));
      void refresh();
    },
    acknowledgeCeApproval() {
      const {ceProfileStatus, ceApprovalUnacknowledged} = getState();
      if (!ceProfileStatus || !ceApprovalUnacknowledged) return;
      preferences.set(`ce.profile.${ceProfileStatus.CEId}.approvalAcknowledged`, true);
      dispatch(actions.ceApprovalAcknowledged());
    },
  };
}

const RuntimeContext = createContext<ReturnType<typeof createRuntime> | null>(null);

function RuntimeTheme({children}: {children: ReactNode}) {
  const theme = useCms(state => state.theme);
  return <CmsThemeProvider theme={theme}>{children}</CmsThemeProvider>;
}

export function RuntimeProvider({product, namespace, demoData = false, children}: {product: Product; namespace: string; demoData?: boolean; children: ReactNode}) {
  const [runtime] = useState(() => createRuntime(product, namespace, demoData));
  return (
    <RuntimeContext.Provider value={runtime}>
      <Provider store={runtime.store}><RuntimeTheme>{children}</RuntimeTheme></Provider>
    </RuntimeContext.Provider>
  );
}

export function useRuntime() {
  const runtime = useContext(RuntimeContext);
  if (!runtime) {
    throw new Error('CMS runtime is unavailable.');
  }
  return runtime;
}

export const selectIsRce = (state: CmsState) => state.session?.role === 'RCE';

export const useCms = useSelector.withTypes<CmsState>();
