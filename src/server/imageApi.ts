import { ContentStatus, ImageGroup, ImageModel } from '../domain/content';
import { ReviewTarget } from '../domain/imageReview';

export interface ImageGenerationRequestBody {
  prompt: string;
  model: ImageModel;
  target?: ReviewTarget;
  segmentIndex?: number;
  contentId?: string;
  candidateCount?: number;
  referenceImage?: string;
}

export interface ImageGenerationResponse {
  group: ImageGroup;
}

export interface BatchImageGenerationSegment {
  index: number;
  image_prompt: string;
}

export interface BatchImageGenerationRequestBody {
  contentId: string;
  coverPrompt: string;
  model: ImageModel;
  segments: BatchImageGenerationSegment[];
  candidateCount?: number;
  referenceImage?: string;
}

export interface BatchImageGenerationResponse {
  status: ContentStatus;
  cover_image: ImageGroup;
  segments: Array<BatchImageGenerationSegment & { image_group: ImageGroup }>;
}

const SAMPLE_IMAGES = [
  'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80',
];

const VALID_MODELS: ImageModel[] = ['gpt-image-2', 'nano-banana-2', 'seedream'];

export function createImageGenerationResponse(body: ImageGenerationRequestBody): ImageGenerationResponse {
  const target = body.target || 'segment';
  const segmentIndex = body.segmentIndex ?? 0;
  const prefix = `${target}-${segmentIndex}`;

  return {
    group: createImageGroup(body.prompt, prefix, body.model),
  };
}

export function createBatchImageGenerationResponse(
  body: BatchImageGenerationRequestBody,
): BatchImageGenerationResponse {
  return {
    status: 'pending_review',
    cover_image: createImageGroup(body.coverPrompt, `${body.contentId}-cover`, body.model),
    segments: body.segments.map((segment) => ({
      ...segment,
      image_group: createImageGroup(segment.image_prompt, `${body.contentId}-segment-${segment.index}`, body.model),
    })),
  };
}

export function validateImageGenerationRequest(body: Partial<ImageGenerationRequestBody>): string | null {
  if (!body.prompt || body.prompt.trim().length === 0) {
    return 'prompt is required';
  }

  if (!body.model || !VALID_MODELS.includes(body.model)) {
    return 'model is invalid';
  }

  return null;
}

export function validateBatchImageGenerationRequest(body: Partial<BatchImageGenerationRequestBody>): string | null {
  if (!body.contentId || body.contentId.trim().length === 0) {
    return 'contentId is required';
  }

  if (!body.coverPrompt || body.coverPrompt.trim().length === 0) {
    return 'coverPrompt is required';
  }

  if (!body.model || !VALID_MODELS.includes(body.model)) {
    return 'model is invalid';
  }

  if (!body.segments || body.segments.length === 0) {
    return 'segments are required';
  }

  return null;
}

function createImageGroup(prompt: string, prefix: string, model: ImageModel): ImageGroup {
  return {
    prompt,
    model,
    status: 'pending',
    candidates: SAMPLE_IMAGES.map((src, index) => ({
      id: `${prefix}-${Date.now()}-${index + 1}`,
      src,
      status: 'pending',
      model,
    })),
  };
}
