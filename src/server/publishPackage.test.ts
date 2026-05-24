import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { writePublishPackage } from './publishPackage';

let tempDir: string;

beforeEach(async () => {
  tempDir = await mkdtemp(join(tmpdir(), 'media-agent-export-'));
});

afterEach(async () => {
  await rm(tempDir, { recursive: true, force: true });
});

describe('publish package export', () => {
  it('writes title, note, tags, and image manifest', async () => {
    const result = await writePublishPackage({
      dataDir: tempDir,
      contentId: '20260524_001',
      title: '发布标题',
      note: '第一段正文',
      tags: ['AI工具', '效率'],
      images: ['/tmp/cover.png', '/tmp/segment-1.png'],
    });

    await expect(readFile(join(result.dir, 'title.txt'), 'utf-8')).resolves.toBe('发布标题\n');
    await expect(readFile(join(result.dir, 'note.txt'), 'utf-8')).resolves.toBe('第一段正文\n');
    await expect(readFile(join(result.dir, 'tags.txt'), 'utf-8')).resolves.toBe('AI工具,效率\n');
    await expect(readFile(join(result.dir, 'images.json'), 'utf-8')).resolves.toContain('/tmp/cover.png');
  });
});
