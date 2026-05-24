import { ContentItem, PublishPlatform, PublishRecord, PublishStatus } from './content';
import { preparePublishNote } from './workflow';

export const PUBLISH_PLATFORMS: PublishPlatform[] = ['douyin', 'xiaohongshu', 'bilibili', 'kuaishou'];

export function ensurePublishRecords(content: ContentItem): ContentItem {
  const existing = content.publish_records || [];

  return {
    ...content,
    publish_records: PUBLISH_PLATFORMS.map((platform) => (
      existing.find((record) => record.platform === platform) || createPublishRecord(platform)
    )),
  };
}

export function setPublishPlatformSelected(
  content: ContentItem,
  platform: PublishPlatform,
  selected: boolean,
): ContentItem {
  return updatePublishRecord(ensurePublishRecords(content), platform, {
    selected,
  });
}

export function startPublishPreparation(content: ContentItem, platform: PublishPlatform): ContentItem {
  return updatePublishRecord(ensurePublishRecords(content), platform, {
    selected: true,
    status: 'preparing',
    error: undefined,
    updated_at: new Date().toISOString(),
  });
}

export function completePublishPreparation(
  content: ContentItem,
  platform: PublishPlatform,
  command: string,
): ContentItem {
  return updatePublishRecord(ensurePublishRecords(content), platform, {
    selected: true,
    status: 'prepared',
    command,
    error: undefined,
    updated_at: new Date().toISOString(),
  });
}

export function failPublishPreparation(
  content: ContentItem,
  platform: PublishPlatform,
  error: string,
): ContentItem {
  return updatePublishRecord(ensurePublishRecords(content), platform, {
    status: 'failed',
    error,
    updated_at: new Date().toISOString(),
  });
}

export function confirmPlatformPublished(content: ContentItem, platform: PublishPlatform): ContentItem {
  const updated = updatePublishRecord(ensurePublishRecords(content), platform, {
    selected: true,
    status: 'published',
    error: undefined,
    updated_at: new Date().toISOString(),
  });
  const selectedRecords = (updated.publish_records || []).filter((record) => record.selected);
  const allSelectedPublished = selectedRecords.length > 0
    && selectedRecords.every((record) => record.status === 'published');

  return {
    ...updated,
    status: allSelectedPublished ? 'published' : updated.status,
  };
}

export function collectPublishAssets(content: ContentItem): { images: string[]; note: string; ready: boolean } {
  const cover = content.cover_image?.status === 'approved'
    ? findSelectedImage(content.cover_image)
    : undefined;
  const segmentImages = content.segments.map((segment) => (
    segment.image_group?.status === 'approved'
      ? findSelectedImage(segment.image_group)
      : undefined
  ));
  const images = [cover, ...segmentImages].filter(Boolean) as string[];

  return {
    images,
    note: preparePublishNote(content),
    ready: Boolean(cover) && segmentImages.every(Boolean),
  };
}

function createPublishRecord(platform: PublishPlatform): PublishRecord {
  return {
    platform,
    selected: platform === 'douyin' || platform === 'xiaohongshu',
    status: 'pending',
  };
}

function findSelectedImage(group: NonNullable<ContentItem['cover_image']>): string | undefined {
  const selected = group.candidates.find((candidate) => candidate.id === group.selected_candidate_id);
  const approved = group.candidates.find((candidate) => candidate.status === 'approved');

  return selected?.local_path || selected?.src || approved?.local_path || approved?.src;
}

function updatePublishRecord(
  content: ContentItem,
  platform: PublishPlatform,
  updates: Partial<Pick<PublishRecord, 'selected' | 'status' | 'command' | 'error' | 'updated_at'>>,
): ContentItem {
  return {
    ...content,
    publish_records: (content.publish_records || []).map((record) => (
      record.platform === platform
        ? {
          ...record,
          ...updates,
          status: (updates.status || record.status) as PublishStatus,
        }
        : record
    )),
  };
}
