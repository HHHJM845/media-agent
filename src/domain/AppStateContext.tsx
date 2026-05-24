import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { ContentItem } from './content';
import {
  AppSettings,
  AppSettingsUpdate,
  AppState,
  createInitialAppState,
  loadAppState,
  saveAppState,
  updateSettings,
  upsertContent,
} from './storage';

interface AppStateContextValue {
  state: AppState;
  settings: AppSettings;
  contents: ContentItem[];
  getContent: (id?: string) => ContentItem | undefined;
  saveContent: (content: ContentItem) => void;
  saveSettings: (settings: AppSettingsUpdate) => void;
  resetDemoState: () => void;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [hydratedFromServer, setHydratedFromServer] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function hydrateState() {
      try {
        const response = await fetch('http://localhost:3001/api/app-state');
        const payload = await response.json() as { ok: boolean; state?: AppState };

        if (!cancelled && response.ok && payload.ok && payload.state) {
          setState((current) => {
            if (payload.state!.contents.length === 0 && current.contents.length > 0) {
              return current;
            }

            return payload.state!;
          });
        }
      } catch {
        // LocalStorage remains the offline fallback when the backend is not running.
      } finally {
        if (!cancelled) {
          setHydratedFromServer(true);
        }
      }
    }

    void hydrateState();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    saveAppState(state);
    if (!hydratedFromServer) {
      return;
    }

    void fetch('http://localhost:3001/api/app-state', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(state),
    }).catch(() => {
      // The browser cache has already been updated; backend sync can retry on the next state change.
    });
  }, [hydratedFromServer, state]);

  const value = useMemo<AppStateContextValue>(() => ({
    state,
    settings: state.settings,
    contents: state.contents,
    getContent: (id) => {
      if (!id) {
        return state.contents[0];
      }

      return state.contents.find((content) => content.id === id);
    },
    saveContent: (content) => {
      setState((current) => upsertContent(current, content));
    },
    saveSettings: (settings) => {
      setState((current) => updateSettings(current, settings));
    },
    resetDemoState: () => setState(createInitialAppState()),
  }), [state]);

  return (
    <AppStateContext.Provider value={value}>
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const context = useContext(AppStateContext);

  if (!context) {
    throw new Error('useAppState must be used inside AppStateProvider');
  }

  return context;
}
