import { ContentItem } from './content';

export interface AppSettings {
  ipAlias: string;
  ipReferenceImage: string;
  stylePrompt: string;
  defaultImageModel: 'gpt-image-2' | 'nano-banana-2' | 'seedream';
  apiKeys: {
    gptImage2: string;
    nanoBanana2: string;
    seedream: string;
    aiHot: string;
  };
  hotSource: {
    endpoint: string;
    mode: 'selected' | 'all';
    sinceHours: number;
  };
  socialAccounts: Record<string, string>;
}

export interface AppState {
  contents: ContentItem[];
  settings: AppSettings;
}

export type AppSettingsUpdate = Partial<Omit<AppSettings, 'apiKeys' | 'hotSource' | 'socialAccounts'>> & {
  apiKeys?: Partial<AppSettings['apiKeys']>;
  hotSource?: Partial<AppSettings['hotSource']>;
  socialAccounts?: Partial<AppSettings['socialAccounts']>;
};

export const APP_STORAGE_KEY = 'media-agent:app-state:v1';

export function createInitialAppState(): AppState {
  return {
    contents: [],
    settings: {
      ipAlias: '黑发眼镜西装男孩 IP 主角',
      ipReferenceImage: 'http://localhost:3001/assets/ip-reference/main_1024.jpeg',
      stylePrompt: 'Q版二次元卡通风，干净线稿，柔和浅色背景，黑发、圆框眼镜、黑色西装白衬衫、领带，保持角色五官和服装一致，高质量图文配图',
      defaultImageModel: 'seedream',
      apiKeys: {
        gptImage2: '',
        nanoBanana2: '',
        seedream: '',
        aiHot: '',
      },
      hotSource: {
        endpoint: 'https://aihot.virxact.com/api/public/items',
        mode: 'selected',
        sinceHours: 72,
      },
      socialAccounts: {
        douyin: 'creator-main',
        xiaohongshu: 'creator-main',
        bilibili: 'creator-main',
        kuaishou: 'creator-main',
      },
    },
  };
}

export function upsertContent(state: AppState, content: ContentItem): AppState {
  const index = state.contents.findIndex((item) => item.id === content.id);

  if (index === -1) {
    return { ...state, contents: [content, ...state.contents] };
  }

  return {
    ...state,
    contents: state.contents.map((item) => (item.id === content.id ? content : item)),
  };
}

export function updateSettings(state: AppState, settings: AppSettingsUpdate): AppState {
  return {
    ...state,
    settings: {
      ...state.settings,
      ...settings,
      apiKeys: {
        ...state.settings.apiKeys,
        ...settings.apiKeys,
      },
      hotSource: {
        ...state.settings.hotSource,
        ...settings.hotSource,
      },
      socialAccounts: {
        ...state.settings.socialAccounts,
        ...settings.socialAccounts,
      },
    },
  };
}

export function loadAppState(): AppState {
  if (typeof window === 'undefined') {
    return createInitialAppState();
  }

  const rawState = window.localStorage.getItem(APP_STORAGE_KEY);
  if (!rawState) {
    return createInitialAppState();
  }

  try {
    const parsed = JSON.parse(rawState) as Partial<AppState>;
    const initial = createInitialAppState();

    return {
      ...initial,
      ...parsed,
      settings: {
        ...initial.settings,
        ...parsed.settings,
        apiKeys: {
          ...initial.settings.apiKeys,
          ...parsed.settings?.apiKeys,
        },
        hotSource: {
          ...initial.settings.hotSource,
          ...parsed.settings?.hotSource,
        },
        socialAccounts: {
          ...initial.settings.socialAccounts,
          ...parsed.settings?.socialAccounts,
        },
      },
    } as AppState;
  } catch {
    return createInitialAppState();
  }
}

export function saveAppState(state: AppState): void {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(APP_STORAGE_KEY, JSON.stringify(state));
}
