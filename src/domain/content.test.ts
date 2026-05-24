import { describe, expect, it } from 'vitest';
import {
  canEnterPublish,
  createDraftContent,
  injectVisualPromptSettings,
} from './content';

describe('content workflow helpers', () => {
  it('creates a draft content item from a selected topic', () => {
    const content = createDraftContent('AI 工具正在重塑个人创作', new Date('2026-05-23T08:30:00Z'));

    expect(content.id).toBe('20260523_001');
    expect(content.topic).toBe('AI 工具正在重塑个人创作');
    expect(content.status).toBe('draft');
    expect(content.platform_target).toEqual([]);
    expect(content.segments).toEqual([]);
  });

  it('injects IP identity and house style into every visual prompt once', () => {
    const content = createDraftContent('夏季极简穿搭', new Date('2026-05-23T08:30:00Z'));
    content.cover_prompt = '白色背景中的人物封面';
    content.segments = [
      { index: 1, text: '第一段正文', image_prompt: '人物站在衣帽间前' },
      { index: 2, text: '第二段正文', image_prompt: '人物走在城市街道上，IP主角，杂志感写实插画' },
    ];

    const injected = injectVisualPromptSettings(content, {
      ipAlias: 'IP主角',
      stylePrompt: '杂志感写实插画',
    });

    expect(injected.cover_prompt).toBe('白色背景中的人物封面，IP主角，杂志感写实插画');
    expect(injected.segments[0].image_prompt).toBe('人物站在衣帽间前，IP主角，杂志感写实插画');
    expect(injected.segments[1].image_prompt).toBe('人物走在城市街道上，IP主角，杂志感写实插画');
  });

  it('allows publishing only when cover and every segment image are approved', () => {
    const content = createDraftContent('发布门禁测试', new Date('2026-05-23T08:30:00Z'));
    content.cover_image = {
      prompt: '封面',
      candidates: [{ id: 'cover-1', src: '/cover.png', status: 'approved' }],
      selected_candidate_id: 'cover-1',
      status: 'approved',
    };
    content.segments = [
      {
        index: 1,
        text: '第一段',
        image_prompt: '第一张图',
        image_group: {
          prompt: '第一张图',
          candidates: [{ id: 'seg-1', src: '/seg-1.png', status: 'approved' }],
          selected_candidate_id: 'seg-1',
          status: 'approved',
        },
      },
      {
        index: 2,
        text: '第二段',
        image_prompt: '第二张图',
        image_group: {
          prompt: '第二张图',
          candidates: [{ id: 'seg-2', src: '/seg-2.png', status: 'pending' }],
          selected_candidate_id: 'seg-2',
          status: 'pending',
        },
      },
    ];

    expect(canEnterPublish(content)).toBe(false);

    content.segments[1].image_group!.status = 'approved';
    content.segments[1].image_group!.candidates[0].status = 'approved';

    expect(canEnterPublish(content)).toBe(true);
  });
});
