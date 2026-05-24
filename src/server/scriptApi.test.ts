import { describe, expect, it } from 'vitest';
import {
  createGeneratedScriptResponse,
  createRegeneratedScriptResponse,
  createRewrittenSegmentResponse,
} from './scriptApi';

describe('script API helpers', () => {
  it('creates a generated script payload with visual prompt settings injected', () => {
    const response = createGeneratedScriptResponse({
      topic: 'AI 图文工作台 MVP',
      ipAlias: '蓝色外套 IP 角色',
      stylePrompt: '杂志感写实插画',
    });

    expect(response.title).toBe('AI 图文工作台 MVP');
    expect(response.tags).toEqual(['AI工具', '个人创作', '效率提升']);
    expect(response.cover_prompt).toContain('蓝色外套 IP 角色');
    expect(response.segments).toHaveLength(3);
    expect(response.segments[0].image_prompt).toContain('杂志感写实插画');
  });

  it('regenerates a script payload for the same topic', () => {
    const response = createRegeneratedScriptResponse({
      topic: 'AI 图文工作台 MVP',
      ipAlias: 'IP主角',
      stylePrompt: '统一画风',
    });

    expect(response.title).toBe('AI 图文工作台 MVP');
    expect(response.cover_prompt).toContain('统一画风');
    expect(response.segments).toHaveLength(3);
  });

  it('rewrites one segment payload', () => {
    const response = createRewrittenSegmentResponse({
      topic: 'AI 图文工作台 MVP',
      segmentIndex: 2,
      ipAlias: 'IP主角',
      stylePrompt: '统一画风',
    });

    expect(response.index).toBe(2);
    expect(response.text).toContain('换一个角度看');
    expect(response.image_prompt).toContain('IP主角');
  });
});
