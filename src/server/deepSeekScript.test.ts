import { describe, expect, it } from 'vitest';
import {
  buildDeepSeekScriptRequest,
  parseDeepSeekScriptResponse,
} from './deepSeekScript';

describe('DeepSeek script adapter', () => {
  it('builds a JSON-mode chat completion request for script generation', () => {
    const request = buildDeepSeekScriptRequest({
      topic: 'AI 图文工作台',
      ipAlias: '蓝色外套 IP 角色',
      stylePrompt: '杂志感写实插画',
    });

    expect(request.model).toBe('deepseek-v4-flash');
    expect(request.response_format).toEqual({ type: 'json_object' });
    expect(request.messages[0].content).toContain('json');
    expect(request.messages[1].content).toContain('AI 图文工作台');
    expect(request.messages[1].content).toContain('蓝色外套 IP 角色');
  });

  it('parses and normalizes the generated script JSON', () => {
    const script = parseDeepSeekScriptResponse(JSON.stringify({
      title: 'AI 图文工作台',
      tags: ['AI工具', '#效率'],
      cover_prompt: '封面描述',
      segments: [
        {
          text: '第一段正文',
          image_prompt: '第一段画面',
        },
      ],
    }), {
      ipAlias: 'IP主角',
      stylePrompt: '统一画风',
    });

    expect(script.tags).toEqual(['AI工具', '效率']);
    expect(script.segments[0].index).toBe(1);
    expect(script.cover_prompt).toContain('IP主角');
    expect(script.segments[0].image_prompt).toContain('统一画风');
  });
});
