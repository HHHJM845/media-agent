import { describe, expect, it } from 'vitest';
import { createDraftContent } from './content';
import { createInitialAppState, updateSettings, upsertContent } from './storage';

describe('app storage state helpers', () => {
  it('upserts content without losing other items', () => {
    const state = createInitialAppState();
    const first = createDraftContent('第一个选题', new Date('2026-05-23T08:30:00Z'), 1);
    const second = createDraftContent('第二个选题', new Date('2026-05-23T08:31:00Z'), 2);

    const withTwo = upsertContent(upsertContent(state, first), second);
    const changedFirst = { ...first, title: '修改后的标题' };
    const updated = upsertContent(withTwo, changedFirst);

    expect(updated.contents).toHaveLength(2);
    expect(updated.contents.find((item) => item.id === first.id)?.title).toBe('修改后的标题');
    expect(updated.contents.find((item) => item.id === second.id)?.topic).toBe('第二个选题');
  });

  it('updates settings while preserving existing values', () => {
    const state = createInitialAppState();
    const updated = updateSettings(state, {
      ipAlias: '蓝色外套的固定 IP 角色',
      defaultImageModel: 'seedream',
      apiKeys: {
        gptImage2: 'openai-key',
      },
      hotSource: {
        mode: 'all',
        sinceHours: 24,
      },
      ipReferenceImage: 'data:image/png;base64,abc',
    });

    expect(updated.settings.ipAlias).toBe('蓝色外套的固定 IP 角色');
    expect(updated.settings.defaultImageModel).toBe('seedream');
    expect(updated.settings.apiKeys.gptImage2).toBe('openai-key');
    expect(updated.settings.apiKeys.nanoBanana2).toBe('');
    expect(updated.settings.hotSource.mode).toBe('all');
    expect(updated.settings.hotSource.sinceHours).toBe(24);
    expect(updated.settings.ipReferenceImage).toBe('data:image/png;base64,abc');
    expect(updated.settings.stylePrompt).toBe(state.settings.stylePrompt);
    expect(updated.settings.socialAccounts.xiaohongshu).toBe('creator-main');
  });
});
