export type ContentStatus =
  | 'draft'
  | 'generating_images'
  | 'pending_review'
  | 'pending_publish'
  | 'published';

export type ImageReviewStatus = 'pending' | 'approved' | 'rejected';

export interface ImageCandidate {
  id: string;
  src: string;
  local_path?: string;
  status: ImageReviewStatus;
  model?: ImageModel;
}

export interface ImageGroup {
  prompt: string;
  candidates: ImageCandidate[];
  selected_candidate_id?: string;
  status: ImageReviewStatus;
  model?: ImageModel;
}

export type ImageModel = 'gpt-image-2' | 'nano-banana-2' | 'seedream';

export interface ScriptSegment {
  index: number;
  text: string;
  image_prompt: string;
  image_group?: ImageGroup;
}

export interface ContentItem {
  id: string;
  topic: string;
  platform_target: string[];
  title: string;
  tags: string[];
  cover_prompt: string;
  cover_image?: ImageGroup;
  segments: ScriptSegment[];
  publish_records?: PublishRecord[];
  status: ContentStatus;
  created_at: string;
}

export type PublishPlatform = 'douyin' | 'xiaohongshu' | 'bilibili' | 'kuaishou';
export type PublishStatus = 'pending' | 'preparing' | 'prepared' | 'published' | 'failed';

export interface PublishRecord {
  platform: PublishPlatform;
  selected: boolean;
  status: PublishStatus;
  command?: string;
  error?: string;
  updated_at?: string;
}

export interface VisualPromptSettings {
  ipAlias: string;
  stylePrompt: string;
}

export function createDraftContent(topic: string, now = new Date(), sequence = 1): ContentItem {
  return {
    id: `${formatDateId(now)}_${String(sequence).padStart(3, '0')}`,
    topic,
    platform_target: [],
    title: '',
    tags: [],
    cover_prompt: '',
    segments: [],
    status: 'draft',
    created_at: now.toISOString(),
  };
}

export function injectVisualPromptSettings(
  content: ContentItem,
  settings: VisualPromptSettings,
): ContentItem {
  return {
    ...content,
    cover_prompt: appendMissingPromptParts(content.cover_prompt, settings),
    segments: content.segments.map((segment) => ({
      ...segment,
      image_prompt: appendMissingPromptParts(segment.image_prompt, settings),
    })),
  };
}

export function canEnterPublish(content: ContentItem): boolean {
  if (!content.cover_image || content.cover_image.status !== 'approved') {
    return false;
  }

  return content.segments.every((segment) => segment.image_group?.status === 'approved');
}

function appendMissingPromptParts(prompt: string, settings: VisualPromptSettings): string {
  const parts = [settings.ipAlias, settings.stylePrompt].filter((part) => part.trim().length > 0);
  const missingParts = parts.filter((part) => !prompt.includes(part));

  if (missingParts.length === 0) {
    return prompt;
  }

  return [prompt, ...missingParts].filter(Boolean).join('，');
}

function formatDateId(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');

  return `${year}${month}${day}`;
}
