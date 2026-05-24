import { describe, expect, it } from 'vitest';
import { createDraftContent } from './content';
import {
  collectPublishAssets,
  completePublishPreparation,
  confirmPlatformPublished,
  ensurePublishRecords,
  failPublishPreparation,
  setPublishPlatformSelected,
  startPublishPreparation,
} from './publishing';

describe('publishing helpers', () => {
  it('creates platform publish records when missing', () => {
    const content = ensurePublishRecords(createDraftContent('发布测试', new Date('2026-05-23T08:30:00Z')));

    expect(content.publish_records?.map((record) => record.platform)).toEqual([
      'douyin',
      'xiaohongshu',
      'bilibili',
      'kuaishou',
    ]);
    expect(content.publish_records?.[0].status).toBe('pending');
  });

  it('toggles platform selection', () => {
    const content = ensurePublishRecords(createDraftContent('发布测试', new Date('2026-05-23T08:30:00Z')));
    const updated = setPublishPlatformSelected(content, 'bilibili', false);

    expect(updated.publish_records?.find((record) => record.platform === 'bilibili')?.selected).toBe(false);
  });

  it('tracks prepare lifecycle for one platform', () => {
    const content = ensurePublishRecords(createDraftContent('发布测试', new Date('2026-05-23T08:30:00Z')));
    const preparing = startPublishPreparation(content, 'xiaohongshu');
    const prepared = completePublishPreparation(preparing, 'xiaohongshu', 'sau xiaohongshu upload-note');

    expect(prepared.publish_records?.find((record) => record.platform === 'xiaohongshu')).toMatchObject({
      selected: true,
      status: 'prepared',
      command: 'sau xiaohongshu upload-note',
    });
  });

  it('marks one prepared platform as published without changing unprepared platforms', () => {
    const content = ensurePublishRecords(createDraftContent('发布测试', new Date('2026-05-23T08:30:00Z')));
    const prepared = completePublishPreparation(content, 'xiaohongshu', 'sau xiaohongshu upload-note');
    const published = confirmPlatformPublished(prepared, 'xiaohongshu');

    expect(published.publish_records?.find((record) => record.platform === 'xiaohongshu')).toMatchObject({
      selected: true,
      status: 'published',
    });
    expect(published.publish_records?.find((record) => record.platform === 'douyin')?.status).toBe('pending');
    expect(published.status).toBe('draft');
  });

  it('marks content published only after every selected platform is confirmed', () => {
    const content = ensurePublishRecords(createDraftContent('发布测试', new Date('2026-05-23T08:30:00Z')));
    const preparedXhs = completePublishPreparation(content, 'xiaohongshu', 'sau xiaohongshu upload-note');
    const preparedDouyin = completePublishPreparation(preparedXhs, 'douyin', 'sau douyin upload-note');
    const onePublished = confirmPlatformPublished(preparedDouyin, 'xiaohongshu');
    const allPublished = confirmPlatformPublished(onePublished, 'douyin');

    expect(onePublished.status).toBe('draft');
    expect(allPublished.status).toBe('published');
  });

  it('tracks prepare failures for one platform', () => {
    const content = ensurePublishRecords(createDraftContent('发布测试', new Date('2026-05-23T08:30:00Z')));
    const failed = failPublishPreparation(content, 'douyin', 'login expired');

    expect(failed.publish_records?.find((record) => record.platform === 'douyin')).toMatchObject({
      status: 'failed',
      error: 'login expired',
    });
  });

  it('collects only the approved cover and segment images in order', () => {
    const content = {
      ...createDraftContent('发布测试', new Date('2026-05-23T08:30:00Z')),
      title: '发布标题',
      tags: ['AI工具'],
      cover_image: {
        prompt: '封面',
        status: 'approved' as const,
        selected_candidate_id: 'cover-2',
        candidates: [
          { id: 'cover-1', src: 'cover-a.png', status: 'pending' as const },
          { id: 'cover-2', src: 'cover-b-url.png', local_path: '/tmp/cover-b.png', status: 'approved' as const },
        ],
      },
      segments: [
        {
          index: 1,
          text: '第一段',
          image_prompt: '第一段画面',
          image_group: {
            prompt: '第一段画面',
            status: 'approved' as const,
            selected_candidate_id: 'segment-1-1',
            candidates: [{ id: 'segment-1-1', src: 'segment-1-url.png', local_path: '/tmp/segment-1.png', status: 'approved' as const }],
          },
        },
      ],
    };

    const assets = collectPublishAssets(content);

    expect(assets.images).toEqual(['/tmp/cover-b.png', '/tmp/segment-1.png']);
    expect(assets.note).toBe('第一段\n\n#AI工具');
    expect(assets.ready).toBe(true);
  });
});
