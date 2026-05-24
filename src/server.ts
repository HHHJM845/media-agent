import express from 'express';
import dotenv from 'dotenv';
import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { fetchAiHotDailies, fetchAiHotDaily, fetchAiHotTopics, SourceGroup } from './server/aiHotApi';
import { resolveImageReferenceForProvider, saveImageGroupAssets } from './server/assetStore';
import {
  BatchImageGenerationRequestBody,
  createBatchImageGenerationResponse,
  createImageGenerationResponse,
  ImageGenerationRequestBody,
  validateBatchImageGenerationRequest,
  validateImageGenerationRequest,
} from './server/imageApi';
import { createPublishDryRunResponse, createSauStatusResponse, PublishRequestBody, validatePublishRequest } from './server/publishApi';
import { writePublishPackage } from './server/publishPackage';
import {
  createGeneratedScriptResponse,
  createRewrittenSegmentResponse,
  GenerateScriptRequestBody,
  RewriteSegmentRequestBody,
  validateGenerateScriptRequest,
  validateRewriteSegmentRequest,
} from './server/scriptApi';
import { getDefaultDataDir, readStoredAppState, writeStoredAppState } from './server/stateStore';
import { AppState } from './domain/storage';
import {
  buildSauCheckCommand,
  buildSauLoginCommand,
  buildSauUploadNoteCommand,
  SocialAutoUploadPlatform,
} from './integrations/socialAutoUpload';
import { generateScriptWithDeepSeek } from './server/deepSeekScript';
import { generateImageGroupWithSeedream } from './server/seedreamImage';

dotenv.config();

const app = express();
const port = Number(process.env.PORT || 3001);

app.use(express.json({ limit: '2mb' }));
app.use('/assets', express.static(join(getDefaultDataDir(), 'assets')));
app.use((_, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', 'http://localhost:3000');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-AIHOT-Key');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  next();
});

app.options('*', (_, res) => res.sendStatus(204));

app.get('/api/health', (_, res) => {
  res.json({ ok: true, service: 'media-agent-api' });
});

app.get('/api/app-state', async (_, res) => {
  try {
    res.json({ ok: true, state: await readStoredAppState() });
  } catch (error) {
    res.status(500).json({ ok: false, error: error instanceof Error ? error.message : String(error) });
  }
});

app.put('/api/app-state', async (req, res) => {
  try {
    await writeStoredAppState(getDefaultDataDir(), req.body as AppState);
    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ ok: false, error: error instanceof Error ? error.message : String(error) });
  }
});

app.get('/api/hot-topics', async (req, res) => {
  try {
    const topics = await fetchAiHotTopics({
      mode: req.query.mode === 'all' ? 'all' : 'selected',
      q: typeof req.query.q === 'string' ? req.query.q : undefined,
      category: typeof req.query.category === 'string' ? req.query.category : undefined,
      take: typeof req.query.take === 'string' ? Number(req.query.take) : undefined,
      cursor: typeof req.query.cursor === 'string' ? req.query.cursor : undefined,
      since: typeof req.query.since === 'string' ? req.query.since : undefined,
      sourceGroup: isSourceGroup(req.query.sourceGroup) ? req.query.sourceGroup : 'all',
      endpoint: typeof req.query.endpoint === 'string' ? req.query.endpoint : undefined,
      apiKey: typeof req.headers['x-aihot-key'] === 'string' ? req.headers['x-aihot-key'] : undefined,
    });

    res.json({ ok: true, topics });
  } catch (error) {
    res.status(502).json({
      ok: false,
      error: error instanceof Error ? error.message : String(error),
      topics: [],
    });
  }
});

app.get('/api/aihot/daily', async (req, res) => {
  try {
    const report = await fetchAiHotDaily(
      typeof req.query.date === 'string' ? req.query.date : undefined,
      typeof req.headers['x-aihot-key'] === 'string' ? req.headers['x-aihot-key'] : undefined,
    );

    res.json({ ok: true, report });
  } catch (error) {
    res.status(502).json({
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    });
  }
});

app.get('/api/aihot/dailies', async (req, res) => {
  try {
    const dailies = await fetchAiHotDailies(
      typeof req.query.take === 'string' ? Number(req.query.take) : 14,
      typeof req.headers['x-aihot-key'] === 'string' ? req.headers['x-aihot-key'] : undefined,
    );

    res.json({ ok: true, dailies });
  } catch (error) {
    res.status(502).json({
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    });
  }
});

app.post('/api/script/generate', async (req, res) => {
  const body = req.body as GenerateScriptRequestBody;
  const validationError = validateGenerateScriptRequest(body);

  if (validationError) {
    res.status(400).json({ ok: false, error: validationError });
    return;
  }

  res.json({
    ok: true,
    script: await createScriptWithConfiguredProvider(body),
  });
});

app.post('/api/script/regenerate', async (req, res) => {
  const body = req.body as GenerateScriptRequestBody;
  const validationError = validateGenerateScriptRequest(body);

  if (validationError) {
    res.status(400).json({ ok: false, error: validationError });
    return;
  }

  res.json({
    ok: true,
    script: await createScriptWithConfiguredProvider(body),
  });
});

app.post('/api/script/rewrite-segment', (req, res) => {
  const body = req.body as RewriteSegmentRequestBody;
  const validationError = validateRewriteSegmentRequest(body);

  if (validationError) {
    res.status(400).json({ ok: false, error: validationError });
    return;
  }

  res.json({
    ok: true,
    segment: createRewrittenSegmentResponse(body),
  });
});

app.post('/api/images/generate', (req, res) => {
  const body = req.body as ImageGenerationRequestBody;
  const validationError = validateImageGenerationRequest(body);

  if (validationError) {
    res.status(400).json({ ok: false, error: validationError });
    return;
  }

  void createImageGroupWithConfiguredProvider(body)
    .then((group) => saveGeneratedImageGroup(body.contentId, `${body.target || 'segment'}-${body.segmentIndex ?? 0}`, group))
    .then((group) => res.json({ ok: true, group }))
    .catch((error) => res.status(500).json({ ok: false, error: error instanceof Error ? error.message : String(error) }));
});

app.post('/api/images/generate-batch', async (req, res) => {
  const body = req.body as BatchImageGenerationRequestBody;
  const validationError = validateBatchImageGenerationRequest(body);

  if (validationError) {
    res.status(400).json({ ok: false, error: validationError });
    return;
  }

  if (!process.env.DOUBAO_IMAGE_API_KEY || body.model !== 'seedream') {
    const generated = await persistBatchImageGenerationResponse(body, createBatchImageGenerationResponse(body));
    res.json({
      ok: true,
      ...generated,
    });
    return;
  }

  try {
    const cover_image = await saveGeneratedImageGroup(body.contentId, 'cover', await createImageGroupWithConfiguredProvider({
      prompt: body.coverPrompt,
      model: body.model,
      target: 'cover',
      segmentIndex: 0,
      contentId: body.contentId,
      candidateCount: body.candidateCount || 3,
      referenceImage: body.referenceImage,
    }));
    const segments = await Promise.all(body.segments.map(async (segment) => ({
      ...segment,
      image_group: await saveGeneratedImageGroup(body.contentId, `segment-${segment.index}`, await createImageGroupWithConfiguredProvider({
        prompt: segment.image_prompt,
        model: body.model,
        target: 'segment',
        segmentIndex: segment.index,
        contentId: body.contentId,
        candidateCount: body.candidateCount || 3,
        referenceImage: body.referenceImage,
      })),
    })));

    res.json({
      ok: true,
      status: 'pending_review',
      cover_image,
      segments,
    });
  } catch (error) {
    console.warn('Seedream batch generation failed, falling back to mock:', error);
    const generated = await persistBatchImageGenerationResponse(body, createBatchImageGenerationResponse(body));
    res.json({
      ok: true,
      ...generated,
    });
  }
});

function isSourceGroup(value: unknown): value is SourceGroup {
  return value === 'all' || value === 'first-party' || value === 'news' || value === 'tweet';
}

async function createScriptWithConfiguredProvider(body: GenerateScriptRequestBody) {
  if (!process.env.DEEPSEEK_API_KEY) {
    return createGeneratedScriptResponse(body);
  }

  try {
    return await generateScriptWithDeepSeek(body, {
      apiKey: process.env.DEEPSEEK_API_KEY,
      baseUrl: process.env.DEEPSEEK_BASE_URL,
      model: process.env.DEEPSEEK_SCRIPT_MODEL,
    });
  } catch (error) {
    console.warn('DeepSeek script generation failed, falling back to mock:', error);
    return createGeneratedScriptResponse(body);
  }
}

async function createImageGroupWithConfiguredProvider(body: ImageGenerationRequestBody) {
  const referenceImage = await resolveImageReferenceForProvider(body.referenceImage).catch((error) => {
    console.warn('Image reference resolution failed, continuing without reference image:', error);
    return undefined;
  });
  const providerBody = {
    ...body,
    referenceImage,
  };

  if (!process.env.DOUBAO_IMAGE_API_KEY || body.model !== 'seedream') {
    return createImageGenerationResponse(body).group;
  }

  try {
    return await generateImageGroupWithSeedream(providerBody, {
      apiKey: process.env.DOUBAO_IMAGE_API_KEY,
      baseUrl: process.env.DOUBAO_IMAGE_BASE_URL,
      model: process.env.DOUBAO_IMAGE_MODEL,
    });
  } catch (error) {
    console.warn('Seedream image generation failed, falling back to mock:', error);
    return createImageGenerationResponse(body).group;
  }
}

async function saveGeneratedImageGroup(contentId: string | undefined, groupName: string, group: ReturnType<typeof createImageGenerationResponse>['group']) {
  if (!contentId) {
    return group;
  }

  try {
    return await saveImageGroupAssets({
      contentId,
      groupName,
      group,
    });
  } catch (error) {
    console.warn('Image asset persistence failed, keeping original image URLs:', error);
    return group;
  }
}

async function persistBatchImageGenerationResponse(
  body: BatchImageGenerationRequestBody,
  generated: ReturnType<typeof createBatchImageGenerationResponse>,
) {
  return {
    ...generated,
    cover_image: await saveGeneratedImageGroup(body.contentId, 'cover', generated.cover_image),
    segments: await Promise.all(generated.segments.map(async (segment) => ({
      ...segment,
      image_group: await saveGeneratedImageGroup(body.contentId, `segment-${segment.index}`, segment.image_group),
    }))),
  };
}

app.post('/api/social-auto-upload/upload-note', async (req, res) => {
  const body = req.body as PublishRequestBody;
  const validationError = validatePublishRequest(body);

  if (validationError) {
    res.status(400).json({ ok: false, error: validationError });
    return;
  }

  if (body.dryRun !== false) {
    res.json({ ok: true, ...createPublishDryRunResponse(body) });
    return;
  }

  const command = buildSauUploadNoteCommand(body);

  try {
    const result = await runCommand(command.bin, command.args);
    res.json({ ok: true, executed: true, command, ...result });
  } catch (error) {
    res.status(500).json({
      ok: false,
      executed: true,
      command,
      error: error instanceof Error ? error.message : String(error),
    });
  }
});

app.post('/api/publish-package/export', async (req, res) => {
  const body = req.body as { contentId?: string; title?: string; note?: string; tags?: string[]; images?: string[] };

  if (!body.contentId) {
    res.status(400).json({ ok: false, error: 'contentId is required' });
    return;
  }
  if (!body.title || !body.note || !Array.isArray(body.images) || body.images.length === 0) {
    res.status(400).json({ ok: false, error: 'title, note, and images are required' });
    return;
  }

  try {
    const result = await writePublishPackage({
      contentId: body.contentId,
      title: body.title,
      note: body.note,
      tags: body.tags || [],
      images: body.images,
    });

    res.json({ ok: true, ...result });
  } catch (error) {
    res.status(500).json({ ok: false, error: error instanceof Error ? error.message : String(error) });
  }
});

app.get('/api/social-auto-upload/status', async (req, res) => {
  const platforms = parseSauPlatforms(req.query.platforms);
  const accountName = typeof req.query.accountName === 'string' ? req.query.accountName : 'creator-main';
  const sauAvailable = await isCommandAvailable('sau');
  const accountChecks: Partial<Record<SocialAutoUploadPlatform, boolean>> = {};

  if (sauAvailable) {
    await Promise.all(platforms.map(async (platform) => {
      const command = buildSauCheckCommand(platform, accountName);
      accountChecks[platform] = await runCommand(command.bin, command.args)
        .then(() => true)
        .catch(() => false);
    }));
  }

  res.json({
    ok: true,
    ...createSauStatusResponse({ sauAvailable, accountChecks }),
  });
});

app.post('/api/social-auto-upload/login', async (req, res) => {
  const body = req.body as { platform?: SocialAutoUploadPlatform; accountName?: string };

  if (!body.platform) {
    res.status(400).json({ ok: false, error: 'platform is required' });
    return;
  }

  const command = buildSauLoginCommand(body.platform, body.accountName || 'creator-main');

  if (body.platform === 'bilibili') {
    res.status(400).json({
      ok: false,
      command,
      error: 'Bilibili login requires a local interactive terminal. Please run the command manually.',
    });
    return;
  }

  try {
    const result = await runCommand(command.bin, command.args);
    res.json({ ok: true, command, ...result });
  } catch (error) {
    res.status(500).json({
      ok: false,
      command,
      error: error instanceof Error ? error.message : String(error),
    });
  }
});

app.listen(port, () => {
  console.log(`media-agent API listening on http://localhost:${port}`);
});

function parseSauPlatforms(value: unknown): SocialAutoUploadPlatform[] {
  const fallback: SocialAutoUploadPlatform[] = ['douyin', 'xiaohongshu', 'kuaishou', 'bilibili'];
  if (typeof value !== 'string') {
    return fallback;
  }

  const platforms = value.split(',').filter((platform): platform is SocialAutoUploadPlatform => (
    platform === 'douyin'
    || platform === 'xiaohongshu'
    || platform === 'kuaishou'
    || platform === 'bilibili'
  ));

  return platforms.length > 0 ? platforms : fallback;
}

async function isCommandAvailable(bin: string): Promise<boolean> {
  return runCommand(bin, ['--help']).then(() => true).catch(() => false);
}

function runCommand(bin: string, args: string[]) {
  return new Promise<{ stdout: string; stderr: string }>((resolve, reject) => {
    const child = spawn(bin, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';

    child.stdout.on('data', (chunk) => {
      stdout += chunk.toString();
    });
    child.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
    });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) {
        resolve({ stdout, stderr });
        return;
      }

      reject(new Error(stderr || `${bin} exited with code ${code}`));
    });
  });
}
