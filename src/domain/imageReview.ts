import { ContentItem, ImageCandidate, ImageGroup, ImageModel } from './content';

export type ReviewTarget = 'cover' | 'segment';

interface RegenerateOptions {
  prompt: string;
  model: ImageModel;
}

const REGEN_IMAGES = [
  'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80',
];

export function selectImageCandidate(
  content: ContentItem,
  target: ReviewTarget,
  segmentIndex: number,
  candidateId: string,
): ContentItem {
  return updateImageGroup(content, target, segmentIndex, (group) => ({
    ...group,
    selected_candidate_id: candidateId,
    candidates: group.candidates.map((candidate) => ({
      ...candidate,
      status: candidate.id === candidateId ? 'approved' : 'pending',
    })),
  }));
}

export function approveImageGroup(content: ContentItem, target: ReviewTarget, segmentIndex: number): ContentItem {
  return updateImageGroup(content, target, segmentIndex, (group) => {
    const selectedId = group.selected_candidate_id || group.candidates[0]?.id;

    return {
      ...group,
      selected_candidate_id: selectedId,
      status: 'approved',
      candidates: group.candidates.map((candidate) => ({
        ...candidate,
        status: candidate.id === selectedId ? 'approved' : candidate.status,
      })),
    };
  });
}

export function rejectImageGroup(content: ContentItem, target: ReviewTarget, segmentIndex: number): ContentItem {
  return updateImageGroup(content, target, segmentIndex, (group) => ({
    ...group,
    status: 'rejected',
  }));
}

export function regenerateImageGroup(
  content: ContentItem,
  target: ReviewTarget,
  segmentIndex: number,
  options: RegenerateOptions,
): ContentItem {
  return updateImageGroup(content, target, segmentIndex, () => ({
    prompt: options.prompt,
    model: options.model,
    status: 'pending',
    candidates: REGEN_IMAGES.map((src, index) => ({
      id: `${target}-${segmentIndex}-regen-${Date.now()}-${index + 1}`,
      src,
      status: 'pending',
      model: options.model,
    })),
  }));
}

export function uploadReplacementImage(
  content: ContentItem,
  target: ReviewTarget,
  segmentIndex: number,
  src: string,
): ContentItem {
  return updateImageGroup(content, target, segmentIndex, (group) => {
    const candidate: ImageCandidate = {
      id: `${target}-${segmentIndex}-upload-${Date.now()}`,
      src,
      status: 'approved',
      model: group.model,
    };

    return {
      ...group,
      status: 'approved',
      selected_candidate_id: candidate.id,
      candidates: [...group.candidates, candidate],
    };
  });
}

function updateImageGroup(
  content: ContentItem,
  target: ReviewTarget,
  segmentIndex: number,
  update: (group: ImageGroup) => ImageGroup,
): ContentItem {
  if (target === 'cover' && content.cover_image) {
    return {
      ...content,
      cover_image: update(content.cover_image),
    };
  }

  return {
    ...content,
    segments: content.segments.map((segment) => {
      if (segment.index !== segmentIndex || !segment.image_group) {
        return segment;
      }

      return {
        ...segment,
        image_group: update(segment.image_group),
      };
    }),
  };
}
