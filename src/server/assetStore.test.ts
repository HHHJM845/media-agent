import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ImageGroup } from '../domain/content';
import { resolveImageReferenceForProvider, saveImageGroupAssets } from './assetStore';

let tempDir: string;

beforeEach(async () => {
  tempDir = await mkdtemp(join(tmpdir(), 'media-agent-assets-'));
});

afterEach(async () => {
  await rm(tempDir, { recursive: true, force: true });
});

describe('asset store', () => {
  it('saves data-url image candidates into the content asset directory', async () => {
    const group: ImageGroup = {
      prompt: '参考图',
      model: 'seedream',
      status: 'pending',
      candidates: [
        {
          id: 'candidate-1',
          src: 'data:image/png;base64,aGVsbG8=',
          status: 'pending',
          model: 'seedream',
        },
      ],
    };

    const saved = await saveImageGroupAssets({
      dataDir: tempDir,
      publicBaseUrl: 'http://localhost:3001',
      contentId: '20260524_001',
      groupName: 'cover',
      group,
    });

    expect(saved.candidates[0].src).toBe('http://localhost:3001/assets/20260524_001/cover-01.png');
    expect(saved.candidates[0].local_path).toContain('20260524_001/cover-01.png');
    await expect(readFile(saved.candidates[0].local_path!, 'utf-8')).resolves.toBe('hello');
  });

  it('resolves local asset URLs into data URLs for model providers', async () => {
    await mkdir(join(tempDir, 'assets'), { recursive: true });
    await writeFile(join(tempDir, 'assets', 'ip.jpg'), Buffer.from('hello'));

    const reference = await resolveImageReferenceForProvider('http://localhost:3001/assets/ip.jpg', tempDir);

    expect(reference).toBe('data:image/jpeg;base64,aGVsbG8=');
  });
});
