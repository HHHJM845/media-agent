export type SocialAutoUploadPlatform =
  | 'douyin'
  | 'kuaishou'
  | 'xiaohongshu'
  | 'bilibili';

export interface SauCommand {
  bin: 'sau' | 'uv';
  args: string[];
}

export interface UploadNoteInput {
  platform: SocialAutoUploadPlatform;
  accountName: string;
  images: string[];
  title: string;
  note: string;
  tags?: string[];
}

export function buildSauUploadNoteCommand(input: UploadNoteInput): SauCommand {
  const args = [
    input.platform,
    'upload-note',
    '--account',
    input.accountName,
    '--images',
    ...input.images,
    '--title',
    input.title,
    '--note',
    input.note,
  ];

  if (input.tags?.length) {
    args.push('--tags', input.tags.map((tag) => tag.replace(/^#/, '')).join(','));
  }

  return {
    bin: 'sau',
    args,
  };
}

export function buildSauInstallCommand(repoPath: string): SauCommand {
  return {
    bin: 'uv',
    args: ['pip', 'install', '-e', repoPath],
  };
}

export function buildSauLoginCommand(platform: SocialAutoUploadPlatform, accountName: string): SauCommand {
  return {
    bin: 'sau',
    args: [platform, 'login', '--account', accountName, '--headed'],
  };
}

export function buildSauCheckCommand(platform: SocialAutoUploadPlatform, accountName: string): SauCommand {
  return {
    bin: 'sau',
    args: [platform, 'check', '--account', accountName],
  };
}
