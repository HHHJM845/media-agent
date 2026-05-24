import { ContentItem, ScriptSegment, VisualPromptSettings } from './content';
import { createMockScriptFromTopic } from './workflow';

export function addScriptTag(content: ContentItem, tag: string): ContentItem {
  const normalized = normalizeTag(tag);
  if (!normalized || content.tags.includes(normalized)) {
    return content;
  }

  return {
    ...content,
    tags: [...content.tags, normalized],
  };
}

export function removeScriptTag(content: ContentItem, tag: string): ContentItem {
  return {
    ...content,
    tags: content.tags.filter((existingTag) => existingTag !== tag),
  };
}

export function addSegmentAfterLast(content: ContentItem): ContentItem {
  const nextIndex = content.segments.length + 1;
  const visualParts = inferVisualParts(content);

  return {
    ...content,
    segments: [
      ...content.segments,
      {
        index: nextIndex,
        text: '补充这一段正文，让内容结构更完整。',
        image_prompt: joinPromptParts('补充段落的配图画面', visualParts),
      },
    ],
  };
}

export function deleteSegment(content: ContentItem, index: number): ContentItem {
  return {
    ...content,
    segments: reindexSegments(content.segments.filter((segment) => segment.index !== index)),
  };
}

export function rewriteSegment(content: ContentItem, index: number): ContentItem {
  return {
    ...content,
    segments: content.segments.map((segment) => {
      if (segment.index !== index) {
        return segment;
      }

      const visualParts = inferVisualParts(content);

      return {
        ...segment,
        text: `换一个角度看，${content.topic} 的关键不在于工具本身，而在于它能否变成每天稳定执行的创作流程。`,
        image_prompt: joinPromptParts('创作者从另一个视角审视内容流水线，屏幕上有脚本、配图和发布节点', visualParts),
      };
    }),
  };
}

export function regenerateScript(content: ContentItem, settings: VisualPromptSettings): ContentItem {
  return {
    ...createMockScriptFromTopic(content, settings),
    id: content.id,
    created_at: content.created_at,
    platform_target: content.platform_target,
    status: 'draft',
  };
}

function normalizeTag(tag: string): string {
  return tag.trim().replace(/^#/, '');
}

function reindexSegments(segments: ScriptSegment[]): ScriptSegment[] {
  return segments.map((segment, segmentIndex) => ({
    ...segment,
    index: segmentIndex + 1,
  }));
}

function inferVisualParts(content: ContentItem): string[] {
  const prompt = content.segments[0]?.image_prompt || content.cover_prompt;
  const parts = prompt.split('，').map((part) => part.trim()).filter(Boolean);

  return parts.slice(-2);
}

function joinPromptParts(basePrompt: string, parts: string[]): string {
  return [basePrompt, ...parts].filter(Boolean).join('，');
}
