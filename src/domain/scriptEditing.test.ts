import { describe, expect, it } from 'vitest';
import { createDraftContent } from './content';
import { createMockScriptFromTopic } from './workflow';
import {
  addScriptTag,
  addSegmentAfterLast,
  deleteSegment,
  regenerateScript,
  removeScriptTag,
  rewriteSegment,
} from './scriptEditing';

function scriptedContent() {
  return createMockScriptFromTopic(
    createDraftContent('AI 图文工作台 MVP', new Date('2026-05-23T08:30:00Z')),
    { ipAlias: 'IP主角', stylePrompt: '杂志感写实插画' },
  );
}

describe('script editing helpers', () => {
  it('adds and removes tags without duplicates', () => {
    const content = scriptedContent();

    const withTag = addScriptTag(content, '自动化发布');
    const duplicate = addScriptTag(withTag, '自动化发布');
    const removed = removeScriptTag(duplicate, 'AI工具');

    expect(duplicate.tags.filter((tag) => tag === '自动化发布')).toHaveLength(1);
    expect(removed.tags).toContain('自动化发布');
    expect(removed.tags).not.toContain('AI工具');
  });

  it('adds a new segment after the last segment', () => {
    const content = scriptedContent();
    const updated = addSegmentAfterLast(content);

    expect(updated.segments).toHaveLength(4);
    expect(updated.segments[3]).toEqual({
      index: 4,
      text: '补充这一段正文，让内容结构更完整。',
      image_prompt: '补充段落的配图画面，IP主角，杂志感写实插画',
    });
  });

  it('deletes a segment and reindexes remaining segments', () => {
    const content = scriptedContent();
    const updated = deleteSegment(content, 2);

    expect(updated.segments.map((segment) => segment.index)).toEqual([1, 2]);
    expect(updated.segments[1].text).toBe(content.segments[2].text);
  });

  it('rewrites one segment while keeping other segments unchanged', () => {
    const content = scriptedContent();
    const updated = rewriteSegment(content, 2);

    expect(updated.segments[1].text).toContain('换一个角度看');
    expect(updated.segments[1].image_prompt).toContain('IP主角');
    expect(updated.segments[0]).toEqual(content.segments[0]);
  });

  it('regenerates a script from the same topic with visual settings injected', () => {
    const content = scriptedContent();
    const updated = regenerateScript(content, {
      ipAlias: 'IP主角',
      stylePrompt: '杂志感写实插画',
    });

    expect(updated.id).toBe(content.id);
    expect(updated.title).toBe(content.topic);
    expect(updated.cover_prompt).toContain('IP主角');
    expect(updated.segments).toHaveLength(3);
  });
});
