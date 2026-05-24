import { describe, expect, it } from 'vitest';
import { createDraftContent } from './content';
import { applyMockImageGeneration, createMockScriptFromTopic } from './workflow';
import {
  approveImageGroup,
  rejectImageGroup,
  regenerateImageGroup,
  selectImageCandidate,
  uploadReplacementImage,
} from './imageReview';

function contentWithImages() {
  return applyMockImageGeneration(
    createMockScriptFromTopic(
      createDraftContent('AI 图文工作台 MVP', new Date('2026-05-23T08:30:00Z')),
      { ipAlias: 'IP主角', stylePrompt: '杂志感写实插画' },
    ),
  );
}

describe('image review helpers', () => {
  it('selects and approves a cover candidate', () => {
    const content = contentWithImages();
    const selected = selectImageCandidate(content, 'cover', 0, content.cover_image!.candidates[1].id);
    const approved = approveImageGroup(selected, 'cover', 0);

    expect(approved.cover_image?.selected_candidate_id).toBe(content.cover_image!.candidates[1].id);
    expect(approved.cover_image?.status).toBe('approved');
    expect(approved.cover_image?.candidates[1].status).toBe('approved');
  });

  it('rejects a segment image group', () => {
    const content = contentWithImages();
    const rejected = rejectImageGroup(content, 'segment', 1);

    expect(rejected.segments[0].image_group?.status).toBe('rejected');
  });

  it('regenerates a segment group with a different model and prompt', () => {
    const content = contentWithImages();
    const regenerated = regenerateImageGroup(content, 'segment', 1, {
      prompt: '重新描述后的画面',
      model: 'seedream',
    });

    expect(regenerated.segments[0].image_group?.model).toBe('seedream');
    expect(regenerated.segments[0].image_group?.prompt).toBe('重新描述后的画面');
    expect(regenerated.segments[0].image_group?.candidates[0].id).toContain('regen');
  });

  it('uploads a replacement image and marks the group approved', () => {
    const content = contentWithImages();
    const uploaded = uploadReplacementImage(content, 'cover', 0, 'blob:local-cover');

    expect(uploaded.cover_image?.selected_candidate_id).toContain('upload');
    expect(uploaded.cover_image?.status).toBe('approved');
    expect(uploaded.cover_image?.candidates.at(-1)?.src).toBe('blob:local-cover');
  });
});
