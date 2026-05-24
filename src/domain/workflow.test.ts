import { describe, expect, it } from 'vitest';
import { createDraftContent } from './content';
import {
  applyMockImageGeneration,
  createMockScriptFromTopic,
  preparePublishNote,
} from './workflow';

describe('mock workflow', () => {
  it('creates an editable script from a topic', () => {
    const content = createDraftContent('AI 工具正在重塑个人创作', new Date('2026-05-23T08:30:00Z'));
    const scripted = createMockScriptFromTopic(content, {
      ipAlias: 'IP主角',
      stylePrompt: '杂志感写实插画',
    });

    expect(scripted.title).toBe('AI 工具正在重塑个人创作');
    expect(scripted.tags).toEqual(['AI工具', '个人创作', '效率提升']);
    expect(scripted.cover_prompt).toContain('IP主角');
    expect(scripted.segments).toHaveLength(3);
    expect(scripted.segments[0].image_prompt).toContain('杂志感写实插画');
  });

  it('creates cover and segment image candidate groups', () => {
    const content = createMockScriptFromTopic(
      createDraftContent('AI 工具正在重塑个人创作', new Date('2026-05-23T08:30:00Z')),
      { ipAlias: 'IP主角', stylePrompt: '杂志感写实插画' },
    );

    const generated = applyMockImageGeneration(content);

    expect(generated.status).toBe('pending_review');
    expect(generated.cover_image?.candidates).toHaveLength(3);
    expect(generated.segments[0].image_group?.candidates).toHaveLength(3);
  });

  it('combines segment text and tags into a publish note', () => {
    const content = createMockScriptFromTopic(
      createDraftContent('AI 工具正在重塑个人创作', new Date('2026-05-23T08:30:00Z')),
      { ipAlias: 'IP主角', stylePrompt: '杂志感写实插画' },
    );

    expect(preparePublishNote(content)).toContain('AI 工具正在重塑个人创作，已经不只是一个新鲜话题。');
    expect(preparePublishNote(content)).toContain('#AI工具 #个人创作 #效率提升');
  });
});
