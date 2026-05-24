import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { getDefaultDataDir } from './stateStore';

interface PublishPackageInput {
  dataDir?: string;
  contentId: string;
  title: string;
  note: string;
  tags: string[];
  images: string[];
}

export async function writePublishPackage(input: PublishPackageInput): Promise<{ dir: string }> {
  const dir = join(input.dataDir || getDefaultDataDir(), 'exports', sanitizePathPart(input.contentId));

  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, 'title.txt'), `${input.title}\n`, 'utf-8');
  await writeFile(join(dir, 'note.txt'), `${input.note}\n`, 'utf-8');
  await writeFile(join(dir, 'tags.txt'), `${input.tags.map((tag) => tag.replace(/^#/, '')).join(',')}\n`, 'utf-8');
  await writeFile(join(dir, 'images.json'), `${JSON.stringify(input.images, null, 2)}\n`, 'utf-8');

  return { dir };
}

function sanitizePathPart(value: string): string {
  return value.replace(/[^a-zA-Z0-9_-]/g, '_');
}
