import { describe, expect, it } from 'vitest';
import {
  createBatchImageGenerationResponse,
  createImageGenerationResponse,
  validateBatchImageGenerationRequest,
  validateImageGenerationRequest,
} from './imageApi';

describe('image API helpers', () => {
  it('creates a pending image group with three candidates for a prompt and model', () => {
    const response = createImageGenerationResponse({
      prompt: '创作者在内容工作台审核配图',
      model: 'seedream',
      target: 'segment',
      segmentIndex: 2,
    });

    expect(response.group.prompt).toBe('创作者在内容工作台审核配图');
    expect(response.group.model).toBe('seedream');
    expect(response.group.status).toBe('pending');
    expect(response.group.candidates).toHaveLength(3);
    expect(response.group.candidates[0].id).toContain('segment-2');
  });

  it('requires a prompt and valid model', () => {
    expect(validateImageGenerationRequest({ prompt: '', model: 'seedream' })).toBe('prompt is required');
    expect(validateImageGenerationRequest({ prompt: '画面', model: 'unknown-model' as never })).toBe('model is invalid');
  });

  it('creates cover and segment image groups for a full script', () => {
    const response = createBatchImageGenerationResponse({
      contentId: '20260524_001',
      coverPrompt: '封面画面',
      model: 'gpt-image-2',
      segments: [
        { index: 1, image_prompt: '第一段画面' },
        { index: 2, image_prompt: '第二段画面' },
      ],
    });

    expect(response.cover_image.prompt).toBe('封面画面');
    expect(response.cover_image.candidates[0].id).toContain('20260524_001-cover');
    expect(response.segments).toHaveLength(2);
    expect(response.segments[1].image_group.prompt).toBe('第二段画面');
    expect(response.status).toBe('pending_review');
  });

  it('requires at least one segment for batch generation', () => {
    expect(validateBatchImageGenerationRequest({
      contentId: '20260524_001',
      coverPrompt: '封面',
      model: 'gpt-image-2',
      segments: [],
    })).toBe('segments are required');
  });
});
