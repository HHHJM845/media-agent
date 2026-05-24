import { injectVisualPromptSettings, ScriptSegment, VisualPromptSettings } from '../domain/content';
import { GeneratedScriptResponse, GenerateScriptRequestBody } from './scriptApi';

interface DeepSeekMessage {
  role: 'system' | 'user';
  content: string;
}

interface DeepSeekChatRequest {
  model: string;
  messages: DeepSeekMessage[];
  response_format: { type: 'json_object' };
  thinking: { type: 'disabled' };
  temperature: number;
  max_tokens: number;
}

interface DeepSeekChatResponse {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
}

interface RawGeneratedScript {
  title?: string;
  tags?: string[];
  cover_prompt?: string;
  segments?: Array<Partial<ScriptSegment>>;
}

export interface DeepSeekConfig {
  apiKey: string;
  baseUrl?: string;
  model?: string;
}

export function buildDeepSeekScriptRequest(body: GenerateScriptRequestBody): DeepSeekChatRequest {
  const ipAlias = body.ipAlias || 'IP主角';
  const stylePrompt = body.stylePrompt || '统一画风，高质量图文封面，干净构图';

  return {
    model: process.env.DEEPSEEK_SCRIPT_MODEL || 'deepseek-v4-flash',
    response_format: { type: 'json_object' },
    thinking: { type: 'disabled' },
    temperature: 0.7,
    max_tokens: 1800,
    messages: [
      {
        role: 'system',
        content: [
          '你是一个图文内容脚本策划助手。必须只输出合法 json，不要输出 markdown。',
          'json 结构必须包含 title、tags、cover_prompt、segments。',
          'segments 每项包含 text 和 image_prompt，可包含 index。',
          '每条 image_prompt 必须自然包含 IP 形象指代和统一画风提示词。',
        ].join('\n'),
      },
      {
        role: 'user',
        content: JSON.stringify({
          topic: body.topic,
          ipAlias,
          stylePrompt,
          expected_json: {
            title: '内容标题',
            tags: ['标签1', '标签2'],
            cover_prompt: `封面画面描述，${ipAlias}，${stylePrompt}`,
            segments: [
              {
                index: 1,
                text: '正文文案',
                image_prompt: `配图画面描述，${ipAlias}，${stylePrompt}`,
              },
            ],
          },
        }),
      },
    ],
  };
}

export async function generateScriptWithDeepSeek(
  body: GenerateScriptRequestBody,
  config: DeepSeekConfig,
): Promise<GeneratedScriptResponse> {
  const baseUrl = (config.baseUrl || process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com').replace(/\/$/, '');
  const request = {
    ...buildDeepSeekScriptRequest(body),
    model: config.model || process.env.DEEPSEEK_SCRIPT_MODEL || 'deepseek-v4-flash',
  };
  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify(request),
  });
  const payload = await response.json() as DeepSeekChatResponse & { error?: { message?: string } };

  if (!response.ok) {
    throw new Error(payload.error?.message || `DeepSeek request failed with ${response.status}`);
  }

  const content = payload.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error('DeepSeek returned empty script content');
  }

  return parseDeepSeekScriptResponse(content, {
    ipAlias: body.ipAlias || 'IP主角',
    stylePrompt: body.stylePrompt || '统一画风，高质量图文封面，干净构图',
  });
}

export function parseDeepSeekScriptResponse(
  content: string,
  settings: VisualPromptSettings,
): GeneratedScriptResponse {
  const parsed = JSON.parse(content) as RawGeneratedScript;
  const script = {
    title: parsed.title || '未命名图文脚本',
    tags: (parsed.tags || []).map((tag) => tag.replace(/^#/, '').trim()).filter(Boolean),
    cover_prompt: parsed.cover_prompt || '',
    segments: (parsed.segments || []).map((segment, index) => ({
      index: segment.index || index + 1,
      text: segment.text || '',
      image_prompt: segment.image_prompt || '',
    })),
  };
  const injected = injectVisualPromptSettings({
    id: 'deepseek_preview',
    topic: script.title,
    platform_target: [],
    status: 'draft',
    created_at: new Date(0).toISOString(),
    ...script,
  }, settings);

  return {
    title: injected.title,
    tags: injected.tags,
    cover_prompt: injected.cover_prompt,
    segments: injected.segments,
  };
}
