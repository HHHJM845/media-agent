import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageGroup } from '../domain/content';
import { getDefaultDataDir } from './stateStore';

interface SaveImageGroupAssetsOptions {
  dataDir?: string;
  publicBaseUrl?: string;
  contentId: string;
  groupName: string;
  group: ImageGroup;
}

interface ImageBytes {
  bytes: Buffer;
  extension: string;
}

export async function saveImageGroupAssets(options: SaveImageGroupAssetsOptions): Promise<ImageGroup> {
  const dataDir = options.dataDir || getDefaultDataDir();
  const publicBaseUrl = (options.publicBaseUrl || process.env.APP_PUBLIC_API_BASE_URL || 'http://localhost:3001').replace(/\/$/, '');
  const assetDir = join(dataDir, 'assets', sanitizePathPart(options.contentId));

  await mkdir(assetDir, { recursive: true });

  const candidates = await Promise.all(options.group.candidates.map(async (candidate, index) => {
    if (candidate.local_path) {
      return candidate;
    }

    const image = await readImageBytes(candidate.src);
    const fileName = `${sanitizePathPart(options.groupName)}-${String(index + 1).padStart(2, '0')}.${image.extension}`;
    const localPath = join(assetDir, fileName);

    await writeFile(localPath, image.bytes);

    return {
      ...candidate,
      src: `${publicBaseUrl}/assets/${encodeURIComponent(options.contentId)}/${fileName}`,
      local_path: localPath,
    };
  }));

  return {
    ...options.group,
    candidates,
  };
}

export async function resolveImageReferenceForProvider(src?: string, dataDir = getDefaultDataDir()): Promise<string | undefined> {
  if (!src) {
    return undefined;
  }

  if (src.startsWith('data:') || src.startsWith('http') && !src.includes('localhost')) {
    return src;
  }

  const localPath = src.includes('/assets/')
    ? join(dataDir, 'assets', decodeURIComponent(src.split('/assets/')[1]))
    : src;
  const extension = localPath.toLowerCase().endsWith('.png') ? 'png' : 'jpeg';
  const bytes = await readFile(localPath);

  return `data:image/${extension};base64,${bytes.toString('base64')}`;
}

async function readImageBytes(src: string): Promise<ImageBytes> {
  if (src.startsWith('data:')) {
    const match = src.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
    if (!match) {
      throw new Error('Unsupported data URL image format');
    }

    return {
      bytes: Buffer.from(match[2], 'base64'),
      extension: extensionFromContentType(match[1]),
    };
  }

  const response = await fetch(src);
  if (!response.ok) {
    throw new Error(`Failed to download image asset with ${response.status}`);
  }

  return {
    bytes: Buffer.from(await response.arrayBuffer()),
    extension: extensionFromContentType(response.headers.get('content-type') || 'image/jpeg'),
  };
}

function extensionFromContentType(contentType: string): string {
  if (contentType.includes('png')) return 'png';
  if (contentType.includes('webp')) return 'webp';
  return 'jpg';
}

function sanitizePathPart(value: string): string {
  return value.replace(/[^a-zA-Z0-9_-]/g, '_');
}
