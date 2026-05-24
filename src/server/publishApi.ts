import { buildSauUploadNoteCommand, SocialAutoUploadPlatform } from '../integrations/socialAutoUpload';

export interface PublishRequestBody {
  platform: SocialAutoUploadPlatform;
  accountName: string;
  images: string[];
  title: string;
  note: string;
  dryRun?: boolean;
}

export interface PublishDryRunResponse {
  executed: false;
  command: ReturnType<typeof buildSauUploadNoteCommand>;
}

export interface SauStatusInput {
  sauAvailable: boolean;
  accountChecks: Partial<Record<SocialAutoUploadPlatform, boolean>>;
}

export interface SauStatusResponse {
  available: boolean;
  accounts: Partial<Record<SocialAutoUploadPlatform, 'logged_in' | 'not_logged_in'>>;
}

export function createPublishDryRunResponse(body: PublishRequestBody): PublishDryRunResponse {
  return {
    executed: false,
    command: buildSauUploadNoteCommand({
      platform: body.platform,
      accountName: body.accountName,
      images: body.images,
      title: body.title,
      note: body.note,
    }),
  };
}

export function createSauStatusResponse(input: SauStatusInput): SauStatusResponse {
  return {
    available: input.sauAvailable,
    accounts: Object.fromEntries(
      Object.entries(input.accountChecks).map(([platform, loggedIn]) => [
        platform,
        loggedIn ? 'logged_in' : 'not_logged_in',
      ]),
    ) as SauStatusResponse['accounts'],
  };
}

export function validatePublishRequest(body: Partial<PublishRequestBody>): string | null {
  if (!body.platform) return 'platform is required';
  if (!body.accountName) return 'accountName is required';
  if (!body.title) return 'title is required';
  if (!body.note) return 'note is required';
  if (!Array.isArray(body.images) || body.images.length === 0) return 'at least one image is required';

  return null;
}
