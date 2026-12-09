import React, {createContext, useContext, useState, type ReactNode} from 'react';
import {configureStore, createSlice, type PayloadAction} from '@reduxjs/toolkit';
import {Provider, useSelector} from 'react-redux';
import {createMMKV} from 'react-native-mmkv';
import {apiErrorMessage, type Session, type Snapshot} from '../api/client';
import {CmsThemeProvider} from '../theme/context';
import {parseThemeId, type ThemeId} from '../theme/colors';
import {createMockCms, type FixtureMode} from './mock';

type CmsState = {
  session: Session | null;
  theme: ThemeId;
  fixture: FixtureMode;
  phase: 'idle' | 'loading' | 'ready' | 'error';
  snapshot: Snapshot | null;
  error: string;
};

function createRuntime(namespace: string) {
  const preferences = createMMKV({id: namespace});
  const storedFixture = preferences.getString('fixture');
  const initialState: CmsState = {
    session: null,
    theme: parseThemeId(preferences.getString('theme')),
    fixture: storedFixture === 'Empty' || storedFixture === 'Error once' ? storedFixture : 'Standard',
    phase: 'idle',
    snapshot: null,
    error: '',
  };

  const slice = createSlice({
    name: 'cms',
    initialState,
    reducers: {
      signedIn(state, {payload}: PayloadAction<Session>) {
        state.session = payload;
      },
      signedOut(state) {
        state.session = null;
        state.phase = 'idle';
        state.snapshot = null;
        state.error = '';
      },
      themeChanged(state, {payload}: PayloadAction<ThemeId>) {
        state.theme = payload;
      },
      fixtureChanged(state, {payload}: PayloadAction<FixtureMode>) {
        state.fixture = payload;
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
    },
  });

  const store = configureStore({reducer: slice.reducer});
  const {dispatch, getState} = store;
  const {actions} = slice;
  const mock = createMockCms(() => getState().session?.accessToken);
  mock.configure(initialState.fixture);
  let snapshotVersion = 0;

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
      const data = await mock.api.snapshot();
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
    store,
    api: mock.api,
    refresh,
    acceptSnapshot,
    signIn(session: Session) {
      dispatch(actions.signedIn(session));
    },
    signOut() {
      const token = getState().session?.accessToken;
      if (token) {
        mock.revoke(token);
      }
      ++snapshotVersion;
      dispatch(actions.signedOut());
    },
    setTheme(theme: ThemeId) {
      preferences.set('theme', theme);
      dispatch(actions.themeChanged(theme));
    },
    setFixture(fixture: FixtureMode) {
      preferences.set('fixture', fixture);
      mock.configure(fixture);
      dispatch(actions.fixtureChanged(fixture));
      void refresh();
    },
  };
}

const RuntimeContext = createContext<ReturnType<typeof createRuntime> | null>(null);

function RuntimeTheme({children}: {children: ReactNode}) {
  const theme = useCms(state => state.theme);
  return <CmsThemeProvider theme={theme}>{children}</CmsThemeProvider>;
}

export function RuntimeProvider({namespace, children}: {namespace: string; children: ReactNode}) {
  const [runtime] = useState(() => createRuntime(namespace));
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

export const useCms = useSelector.withTypes<CmsState>();
