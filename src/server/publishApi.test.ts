import { describe, expect, it } from 'vitest';
import { createPublishDryRunResponse, createSauStatusResponse } from './publishApi';

describe('publish API helpers', () => {
  it('creates a dry-run response for social-auto-upload without executing the CLI', () => {
    const response = createPublishDryRunResponse({
      platform: 'xiaohongshu',
      accountName: 'creator-main',
      images: ['/tmp/cover.png', '/tmp/segment-1.png'],
      title: 'AI 图文工作台 MVP',
      note: '第一段正文\n#AI工具',
      dryRun: true,
    });

    expect(response.executed).toBe(false);
    expect(response.command).toEqual({
      bin: 'sau',
      args: [
        'xiaohongshu',
        'upload-note',
        '--account',
        'creator-main',
        '--images',
        '/tmp/cover.png',
        '/tmp/segment-1.png',
        '--title',
        'AI 图文工作台 MVP',
        '--note',
        '第一段正文\n#AI工具',
      ],
    });
  });

  it('creates social-auto-upload status response from command checks', () => {
    const response = createSauStatusResponse({
      sauAvailable: true,
      accountChecks: {
        douyin: true,
        xiaohongshu: false,
      },
    });

    expect(response.available).toBe(true);
    expect(response.accounts.douyin).toBe('logged_in');
    expect(response.accounts.xiaohongshu).toBe('not_logged_in');
  });
});
