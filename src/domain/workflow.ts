import {
  ContentItem,
  ImageGroup,
  ImageModel,
  injectVisualPromptSettings,
  VisualPromptSettings,
} from './content';

const SAMPLE_IMAGES = [
  'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1483058712412-4245e9b90334?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=800&q=80',
];

export function createMockScriptFromTopic(
  content: ContentItem,
  settings: VisualPromptSettings,
): ContentItem {
  const scripted: ContentItem = {
    ...content,
    title: content.topic,
    tags: ['AI工具', '个人创作', '效率提升'],
    cover_prompt: `${content.topic} 的图文封面，主体清晰，适合社交平台首图`,
    segments: [
      {
        index: 1,
        text: `${content.topic}，已经不只是一个新鲜话题。它正在改变普通创作者每天规划、写作和发布内容的方式。`,
        image_prompt: `创作者在桌面前整理 ${content.topic} 的灵感卡片，画面有清晰的工作台和屏幕光。`,
      },
      {
        index: 2,
        text: '真正值得关注的不是工具数量，而是它能不能把重复劳动变成稳定流程，让人把精力留给判断和表达。',
        image_prompt: '一个半自动内容流水线界面，热点、脚本、配图和审核节点按顺序排列。',
      },
      {
        index: 3,
        text: '所以第一版产品应该先跑通核心链路，再逐步接入更复杂的平台发布和数据复盘。',
        image_prompt: '创作者点击审核通过按钮，旁边显示待发布的平台列表和图片素材。',
      },
    ],
  };

  return injectVisualPromptSettings(scripted, settings);
}

export function applyMockImageGeneration(
  content: ContentItem,
  model: ImageModel = 'gpt-image-2',
): ContentItem {
  return {
    ...content,
    status: 'pending_review',
    cover_image: createImageGroup(content.cover_prompt, `${content.id}-cover`, 0, model),
    segments: content.segments.map((segment, index) => ({
      ...segment,
      image_group: createImageGroup(segment.image_prompt, `${content.id}-segment-${segment.index}`, index + 1, model),
    })),
  };
}

export function preparePublishNote(content: ContentItem): string {
  const body = content.segments.map((segment) => segment.text).join('\n\n');
  const tags = content.tags.map((tag) => `#${tag}`).join(' ');

  return [body, tags].filter(Boolean).join('\n\n');
}

function createImageGroup(prompt: string, prefix: string, offset: number, model: ImageModel): ImageGroup {
  return {
    prompt,
    model,
    status: 'pending',
    candidates: [0, 1, 2].map((candidateIndex) => ({
      id: `${prefix}-${candidateIndex + 1}`,
      src: SAMPLE_IMAGES[(offset + candidateIndex) % SAMPLE_IMAGES.length],
      status: 'pending',
      model,
    })),
  };
}
