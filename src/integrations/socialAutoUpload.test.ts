import { describe, expect, it } from 'vitest';
import {
  buildSauCheckCommand,
  buildSauInstallCommand,
  buildSauLoginCommand,
  buildSauUploadNoteCommand,
} from './socialAutoUpload';

describe('social-auto-upload adapter', () => {
  it('builds a sau upload-note command for Xiaohongshu image posts', () => {
    const command = buildSauUploadNoteCommand({
      platform: 'xiaohongshu',
      accountName: 'creator-main',
      images: ['/tmp/media/cover.png', '/tmp/media/segment-1.png'],
      title: '10 个提升效率的 AI 工具',
      note: '正文第一段\n正文第二段\n#AI #效率工具',
      tags: ['AI', '效率工具'],
    });

    expect(command).toEqual({
      bin: 'sau',
      args: [
        'xiaohongshu',
        'upload-note',
        '--account',
        'creator-main',
        '--images',
        '/tmp/media/cover.png',
        '/tmp/media/segment-1.png',
        '--title',
        '10 个提升效率的 AI 工具',
        '--note',
        '正文第一段\n正文第二段\n#AI #效率工具',
        '--tags',
        'AI,效率工具',
      ],
    });
  });

  it('builds install, login, and account check commands', () => {
    expect(buildSauInstallCommand('/opt/social-auto-upload')).toEqual({
      bin: 'uv',
      args: ['pip', 'install', '-e', '/opt/social-auto-upload'],
    });
    expect(buildSauLoginCommand('douyin', 'creator-main')).toEqual({
      bin: 'sau',
      args: ['douyin', 'login', '--account', 'creator-main', '--headed'],
    });
    expect(buildSauCheckCommand('xiaohongshu', 'creator-main')).toEqual({
      bin: 'sau',
      args: ['xiaohongshu', 'check', '--account', 'creator-main'],
    });
  });
});
