import { createDraftContent, ScriptSegment } from '../domain/content';
import { createMockScriptFromTopic } from '../domain/workflow';

export interface GenerateScriptRequestBody {
  topic: string;
  ipAlias?: string;
  stylePrompt?: string;
}

export interface RewriteSegmentRequestBody extends GenerateScriptRequestBody {
  segmentIndex: number;
}

export interface GeneratedScriptResponse {
  title: string;
  tags: string[];
  cover_prompt: string;
  segments: ScriptSegment[];
}

export function createGeneratedScriptResponse(body: GenerateScriptRequestBody): GeneratedScriptResponse {
  const content = createMockScriptFromTopic(
    createDraftContent(body.topic, new Date()),
    {
      ipAlias: body.ipAlias || 'IP主角',
      stylePrompt: body.stylePrompt || '统一画风，高质量图文封面，干净构图',
    },
  );

  return {
    title: content.title,
    tags: content.tags,
    cover_prompt: content.cover_prompt,
    segments: content.segments,
  };
}

export function createRegeneratedScriptResponse(body: GenerateScriptRequestBody): GeneratedScriptResponse {
  return createGeneratedScriptResponse(body);
}

export function createRewrittenSegmentResponse(body: RewriteSegmentRequestBody): ScriptSegment {
  const ipAlias = body.ipAlias || 'IP主角';
  const stylePrompt = body.stylePrompt || '统一画风，高质量图文封面，干净构图';

  return {
    index: body.segmentIndex,
    text: `换一个角度看，${body.topic} 的关键不在于工具本身，而在于它能否变成每天稳定执行的创作流程。`,
    image_prompt: `创作者从另一个视角审视内容流水线，屏幕上有脚本、配图和发布节点，${ipAlias}，${stylePrompt}`,
  };
}

export function validateGenerateScriptRequest(body: Partial<GenerateScriptRequestBody>): string | null {
  if (!body.topic || body.topic.trim().length === 0) {
    return 'topic is required';
  }

  return null;
}

export function validateRewriteSegmentRequest(body: Partial<RewriteSegmentRequestBody>): string | null {
  const baseError = validateGenerateScriptRequest(body);

  if (baseError) {
    return baseError;
  }

  if (!Number.isInteger(body.segmentIndex) || Number(body.segmentIndex) < 1) {
    return 'segmentIndex must be a positive integer';
  }

  return null;
}
