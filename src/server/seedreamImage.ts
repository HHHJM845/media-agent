import { ImageGroup } from '../domain/content';
import { ImageGenerationRequestBody } from './imageApi';

interface SeedreamImageRequest {
  model: string;
  prompt: string;
  image?: string;
  size: string;
  sequential_image_generation: 'disabled' | 'auto';
  response_format: 'url' | 'b64_json';
  stream: false;
  watermark: boolean;
}

interface SeedreamImageResponse {
  model?: string;
  data?: Array<{
    url?: string;
    b64_json?: string;
  }>;
  error?: {
    message?: string;
  };
}

export interface SeedreamConfig {
  apiKey: string;
  baseUrl?: string;
  model?: string;
}

const DEFAULT_SEEDREAM_MODEL = 'doubao-seedream-4-5-251128';
const DEFAULT_SEEDREAM_BASE_URL = 'https://ark.cn-beijing.volces.com/api/v3';

export function buildSeedreamImageRequest(body: ImageGenerationRequestBody): SeedreamImageRequest {
  const request: SeedreamImageRequest = {
    model: process.env.DOUBAO_IMAGE_MODEL || DEFAULT_SEEDREAM_MODEL,
    prompt: body.prompt,
    size: process.env.DOUBAO_IMAGE_SIZE || '2K',
    sequential_image_generation: 'disabled',
    response_format: 'url',
    stream: false,
    watermark: true,
  };

  if (body.referenceImage) {
    request.image = body.referenceImage;
  }

  return request;
}

export async function generateImageGroupWithSeedream(
  body: ImageGenerationRequestBody,
  config: SeedreamConfig,
): Promise<ImageGroup> {
  const candidateCount = Math.max(1, Math.min(body.candidateCount || 1, 4));
  const groups = await Promise.all(Array.from({ length: candidateCount }, () => generateOneImageGroupWithSeedream(body, config)));
  const candidates = groups.flatMap((group) => group.candidates);

  return {
    prompt: body.prompt,
    model: body.model,
    status: 'pending',
    candidates: candidates.map((candidate, index) => ({
      ...candidate,
      id: `${body.target || 'segment'}-${body.segmentIndex ?? 0}-seedream-${Date.now()}-${index + 1}`,
    })),
  };
}

async function generateOneImageGroupWithSeedream(
  body: ImageGenerationRequestBody,
  config: SeedreamConfig,
): Promise<ImageGroup> {
  const baseUrl = (config.baseUrl || process.env.DOUBAO_IMAGE_BASE_URL || DEFAULT_SEEDREAM_BASE_URL).replace(/\/$/, '');
  const request = {
    ...buildSeedreamImageRequest(body),
    model: config.model || process.env.DOUBAO_IMAGE_MODEL || DEFAULT_SEEDREAM_MODEL,
  };
  const response = await fetch(`${baseUrl}/images/generations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify(request),
  });
  const payload = await response.json() as SeedreamImageResponse;

  if (!response.ok) {
    throw new Error(payload.error?.message || `Seedream request failed with ${response.status}`);
  }

  return parseSeedreamImageResponse(payload, body);
}

export function parseSeedreamImageResponse(
  response: SeedreamImageResponse,
  body: ImageGenerationRequestBody,
): ImageGroup {
  const target = body.target || 'segment';
  const segmentIndex = body.segmentIndex ?? 0;
  const candidates = (response.data || [])
    .map((item, index) => {
      const src = item.url || (item.b64_json ? `data:image/png;base64,${item.b64_json}` : '');

      if (!src) {
        return undefined;
      }

      return {
        id: `${target}-${segmentIndex}-seedream-${Date.now()}-${index + 1}`,
        src,
        status: 'pending' as const,
        model: body.model,
      };
    })
    .filter(Boolean) as ImageGroup['candidates'];

  if (candidates.length === 0) {
    throw new Error('Seedream returned no image candidates');
  }

  return {
    prompt: body.prompt,
    model: body.model,
    status: 'pending',
    candidates,
  };
}
