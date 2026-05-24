import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createInitialAppState } from '../domain/storage';
import { readStoredAppState, writeStoredAppState } from './stateStore';

let tempDir: string;

beforeEach(async () => {
  tempDir = await mkdtemp(join(tmpdir(), 'media-agent-state-'));
});

afterEach(async () => {
  await rm(tempDir, { recursive: true, force: true });
});

describe('state store', () => {
  it('returns initial state when no state file exists', async () => {
    const state = await readStoredAppState(tempDir);

    expect(state).toEqual(createInitialAppState());
  });

  it('writes and reads app state from disk', async () => {
    const state = {
      ...createInitialAppState(),
      contents: [
        {
          id: '20260524_001',
          topic: '本地持久化',
          platform_target: [],
          title: '本地持久化',
          tags: ['工作台'],
          cover_prompt: '封面',
          segments: [],
          status: 'draft' as const,
          created_at: '2026-05-24T00:00:00.000Z',
        },
      ],
    };

    await writeStoredAppState(tempDir, state);
    const stored = await readStoredAppState(tempDir);

    expect(stored.contents[0].id).toBe('20260524_001');
    expect(stored.settings.hotSource.endpoint).toBe(createInitialAppState().settings.hotSource.endpoint);
  });

  it('merges older partial state with current defaults', async () => {
    await writeStoredAppState(tempDir, {
      contents: [],
      settings: {
        ...createInitialAppState().settings,
        apiKeys: {
          gptImage2: 'openai-key',
        } as never,
      },
    });

    const stored = await readStoredAppState(tempDir);

    expect(stored.settings.apiKeys.gptImage2).toBe('openai-key');
    expect(stored.settings.apiKeys.aiHot).toBe('');
    expect(stored.settings.socialAccounts.xiaohongshu).toBe('creator-main');
  });
});
