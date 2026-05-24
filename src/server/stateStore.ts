import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { AppState, createInitialAppState } from '../domain/storage';

const STATE_FILE_NAME = 'app-state.json';

export async function readStoredAppState(dataDir = getDefaultDataDir()): Promise<AppState> {
  try {
    const rawState = await readFile(getStateFilePath(dataDir), 'utf-8');
    return mergeAppStateDefaults(JSON.parse(rawState) as Partial<AppState>);
  } catch (error) {
    if (isNotFoundError(error)) {
      return createInitialAppState();
    }

    throw error;
  }
}

export async function writeStoredAppState(dataDir: string, state: AppState): Promise<void> {
  await mkdir(dataDir, { recursive: true });
  await writeFile(getStateFilePath(dataDir), JSON.stringify(mergeAppStateDefaults(state), null, 2), 'utf-8');
}

export function getDefaultDataDir(): string {
  return join(process.cwd(), 'data');
}

function getStateFilePath(dataDir: string): string {
  return join(dataDir, STATE_FILE_NAME);
}

function mergeAppStateDefaults(state: Partial<AppState>): AppState {
  const initial = createInitialAppState();

  return {
    ...initial,
    ...state,
    contents: state.contents || initial.contents,
    settings: {
      ...initial.settings,
      ...state.settings,
      apiKeys: {
        ...initial.settings.apiKeys,
        ...state.settings?.apiKeys,
      },
      hotSource: {
        ...initial.settings.hotSource,
        ...state.settings?.hotSource,
      },
      socialAccounts: {
        ...initial.settings.socialAccounts,
        ...state.settings?.socialAccounts,
      },
    },
  };
}

function isNotFoundError(error: unknown): boolean {
  return typeof error === 'object'
    && error !== null
    && 'code' in error
    && error.code === 'ENOENT';
}
