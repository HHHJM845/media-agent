import { describe, expect, it } from 'vitest';
import {
  buildAiHotDailiesUrl,
  buildAiHotDailyUrl,
  buildAiHotUrl,
  filterTopicsBySourceGroup,
  mapAiHotItemsToTopics,
} from './aiHotApi';

describe('AI HOT API helpers', () => {
  it('builds AI HOT URL from a custom endpoint and query options', () => {
    const url = buildAiHotUrl({
      endpoint: 'https://aihot.virxact.com/api/public/items',
      mode: 'all',
      q: 'OpenAI',
      category: 'ai-models',
      since: '2026-05-23T00:00:00.000Z',
      take: 50,
    });

    expect(url.toString()).toBe('https://aihot.virxact.com/api/public/items?mode=all&take=50&q=OpenAI&category=ai-models&since=2026-05-23T00%3A00%3A00.000Z');
  });

  it('maps AI HOT items into hot topic cards for the product', () => {
    const topics = mapAiHotItemsToTopics([
      {
        id: 'item-1',
        title: '飞书-Claude Code桥接开源项目',
        url: 'https://x.com/dotey/status/1',
        source: 'X：宝玉 (@dotey)',
        publishedAt: '2026-05-23T07:15:51.000Z',
        summary: '一个连接飞书与 Claude Code 的项目。',
        category: 'ai-models',
      },
    ], new Date('2026-05-23T08:15:51.000Z'));

    expect(topics).toEqual([
      {
        id: 'item-1',
        title: '飞书-Claude Code桥接开源项目',
        source: 'X：宝玉 (@dotey)',
        sourceCode: 'X',
        sourceColor: 'bg-secondary-container text-on-secondary-container',
        avatarColor: 'bg-secondary-container',
        time: '1小时前 抓取',
        hotness: '模型',
        ipMatch: expect.any(Number),
        selected: false,
        url: 'https://x.com/dotey/status/1',
        summary: '一个连接飞书与 Claude Code 的项目。',
        category: 'ai-models',
      },
    ]);
  });

  it('filters topics by AI HOT source group', () => {
    const topics = mapAiHotItemsToTopics([
      {
        id: 'x-1',
        title: '推文动态',
        url: 'https://x.com/example/status/1',
        source: 'X：Example',
        publishedAt: '2026-05-23T07:15:51.000Z',
        category: 'tip',
      },
      {
        id: 'rss-1',
        title: '资讯动态',
        url: 'https://example.com/news',
        source: 'IT之家（RSS）',
        publishedAt: '2026-05-23T07:15:51.000Z',
        category: 'industry',
      },
      {
        id: 'first-1',
        title: '官方博客',
        url: 'https://huggingface.co/blog/example',
        source: 'Hugging Face：Blog（RSS）',
        publishedAt: '2026-05-23T07:15:51.000Z',
        category: 'paper',
      },
    ], new Date('2026-05-23T08:15:51.000Z'));

    expect(filterTopicsBySourceGroup(topics, 'tweet').map((topic) => topic.id)).toEqual(['x-1']);
    expect(filterTopicsBySourceGroup(topics, 'news').map((topic) => topic.id)).toEqual(['rss-1']);
    expect(filterTopicsBySourceGroup(topics, 'first-party').map((topic) => topic.id)).toEqual(['first-1']);
  });

  it('builds daily and dailies endpoint URLs', () => {
    expect(buildAiHotDailyUrl().toString()).toBe('https://aihot.virxact.com/api/public/daily');
    expect(buildAiHotDailyUrl('2026-05-07').toString()).toBe('https://aihot.virxact.com/api/public/daily/2026-05-07');
    expect(buildAiHotDailiesUrl(14).toString()).toBe('https://aihot.virxact.com/api/public/dailies?take=14');
  });
});
