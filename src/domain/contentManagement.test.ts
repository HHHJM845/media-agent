import { describe, expect, it } from 'vitest';
import { ContentItem, ContentStatus } from './content';
import { filterAndSortContents, getContentStats } from './contentManagement';

function item(id: string, title: string, status: ContentStatus, createdAt: string): ContentItem {
  return {
    id,
    topic: title,
    platform_target: [],
    title,
    tags: [],
    cover_prompt: '',
    segments: [],
    status,
    created_at: createdAt,
  };
}

describe('content management helpers', () => {
  const contents = [
    item('20260523_001', 'AI 图文工作台', 'draft', '2026-05-23T08:00:00.000Z'),
    item('20260523_002', '热点选题流水线', 'pending_review', '2026-05-23T09:00:00.000Z'),
    item('20260522_001', '发布准备检查', 'pending_publish', '2026-05-22T10:00:00.000Z'),
    item('20260521_001', '旧内容复盘', 'published', '2026-05-21T10:00:00.000Z'),
  ];

  it('filters by query and status', () => {
    const result = filterAndSortContents(contents, {
      query: '热点',
      status: 'pending_review',
      sort: 'newest',
    });

    expect(result.map((content) => content.id)).toEqual(['20260523_002']);
  });

  it('sorts oldest first when requested', () => {
    const result = filterAndSortContents(contents, {
      query: '',
      status: 'all',
      sort: 'oldest',
    });

    expect(result.map((content) => content.id)).toEqual([
      '20260521_001',
      '20260522_001',
      '20260523_001',
      '20260523_002',
    ]);
  });

  it('computes dashboard stats from local content', () => {
    expect(getContentStats(contents)).toEqual({
      total: 4,
      published: 1,
      waiting: 2,
      generating: 0,
      draft: 1,
    });
  });
});
