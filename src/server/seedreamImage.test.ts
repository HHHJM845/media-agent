import { describe, expect, it } from 'vitest';
import {
  buildSeedreamImageRequest,
  parseSeedreamImageResponse,
} from './seedreamImage';

describe('Seedream image adapter', () => {
  it('builds a Volcengine Ark image generation request', () => {
    const request = buildSeedreamImageRequest({
      prompt: 'IP主角在内容工作台审核配图',
      model: 'seedream',
      target: 'segment',
      segmentIndex: 1,
      referenceImage: 'data:image/jpeg;base64,abc123',
    });

    expect(request.model).toBe('doubao-seedream-4-5-251128');
    expect(request.prompt).toBe('IP主角在内容工作台审核配图');
    expect(request.image).toBe('data:image/jpeg;base64,abc123');
    expect(request.size).toBe('2K');
    expect(request.response_format).toBe('url');
    expect(request.sequential_image_generation).toBe('disabled');
  });

  it('parses Seedream image urls into image candidates', () => {
    const group = parseSeedreamImageResponse({
      model: 'doubao-seedream-4-5-251128',
      data: [
        { url: 'https://example.com/a.png' },
        { url: 'https://example.com/b.png' },
      ],
    }, {
      prompt: '画面描述',
      model: 'seedream',
      target: 'cover',
      segmentIndex: 0,
    });

    expect(group.prompt).toBe('画面描述');
    expect(group.model).toBe('seedream');
    expect(group.status).toBe('pending');
    expect(group.candidates.map((candidate) => candidate.src)).toEqual([
      'https://example.com/a.png',
      'https://example.com/b.png',
    ]);
    expect(group.candidates[0].id).toContain('cover-0-seedream');
  });
});
