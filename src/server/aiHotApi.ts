export interface AiHotItem {
  id: string;
  title: string;
  title_en?: string | null;
  url: string;
  source: string;
  publishedAt?: string | null;
  summary?: string | null;
  category?: string | null;
}

export interface AiHotResponse {
  count: number;
  hasNext: boolean;
  nextCursor?: string;
  items: AiHotItem[];
}

export interface AiHotDailyReport {
  date: string;
  generatedAt: string;
  windowStart: string;
  windowEnd: string;
  lead?: {
    title: string;
    leadParagraph: string;
  } | null;
  sections: Array<{
    label: string;
    items: Array<{
      title: string;
      summary?: string;
      sourceUrl: string;
      sourceName: string;
    }>;
  }>;
  flashes?: Array<{
    title: string;
    sourceName: string;
    sourceUrl: string;
    publishedAt?: string;
  }>;
}

export interface AiHotDailiesResponse {
  count: number;
  items: Array<{
    date: string;
    generatedAt: string;
    leadTitle?: string;
  }>;
}

export interface HotTopicDto {
  id: string;
  title: string;
  source: string;
  sourceCode: string;
  sourceColor: string;
  avatarColor: string;
  time: string;
  hotness: string;
  ipMatch: number;
  selected: boolean;
  url: string;
  summary?: string;
  category?: string;
}

export interface FetchAiHotOptions {
  endpoint?: string;
  mode?: 'selected' | 'all';
  q?: string;
  category?: string;
  take?: number;
  cursor?: string;
  since?: string;
  sourceGroup?: SourceGroup;
  apiKey?: string;
}

export type SourceGroup = 'all' | 'first-party' | 'news' | 'tweet';

export async function fetchAiHotTopics(options: FetchAiHotOptions = {}): Promise<HotTopicDto[]> {
  const url = buildAiHotUrl(options);
  const response = await fetchAiHotJson<AiHotResponse>(url, options.apiKey);

  return filterTopicsBySourceGroup(mapAiHotItemsToTopics(response.items), options.sourceGroup || 'all');
}

export async function fetchAiHotDaily(date?: string, apiKey?: string): Promise<AiHotDailyReport> {
  return fetchAiHotJson<AiHotDailyReport>(buildAiHotDailyUrl(date), apiKey);
}

export async function fetchAiHotDailies(take = 14, apiKey?: string): Promise<AiHotDailiesResponse> {
  return fetchAiHotJson<AiHotDailiesResponse>(buildAiHotDailiesUrl(take), apiKey);
}

async function fetchAiHotJson<T>(url: URL, apiKey?: string): Promise<T> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'User-Agent': 'Mozilla/5.0 media-agent/0.1 AIHOT integration',
  };

  if (apiKey) {
    headers.Authorization = `Bearer ${apiKey}`;
  }

  const response = await fetch(url, {
    headers,
  });

  if (!response.ok) {
    throw new Error(`AI HOT request failed with ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export function buildAiHotUrl(options: FetchAiHotOptions = {}): URL {
  const url = new URL(options.endpoint || 'https://aihot.virxact.com/api/public/items');
  url.searchParams.set('mode', options.mode || 'selected');
  url.searchParams.set('take', String(options.take || 50));

  if (options.q) url.searchParams.set('q', options.q);
  if (options.category) url.searchParams.set('category', options.category);
  if (options.cursor) url.searchParams.set('cursor', options.cursor);
  if (options.since) url.searchParams.set('since', options.since);

  return url;
}

export function buildAiHotDailyUrl(date?: string): URL {
  return new URL(date
    ? `https://aihot.virxact.com/api/public/daily/${date}`
    : 'https://aihot.virxact.com/api/public/daily');
}

export function buildAiHotDailiesUrl(take = 14): URL {
  const url = new URL('https://aihot.virxact.com/api/public/dailies');
  url.searchParams.set('take', String(take));

  return url;
}

export function mapAiHotItemsToTopics(items: AiHotItem[], now = new Date()): HotTopicDto[] {
  return items.map((item) => {
    const sourceCode = getSourceCode(item.source);
    const colors = getSourceColors(sourceCode);

    return {
      id: item.id,
      title: item.title,
      source: item.source,
      sourceCode,
      sourceColor: colors.sourceColor,
      avatarColor: colors.avatarColor,
      time: `${formatAgeMinutes(item.publishedAt, now)} 抓取`,
      hotness: item.category ? categoryLabel(item.category) : '精选',
      ipMatch: scoreTopicFit(item),
      selected: false,
      url: item.url,
      summary: item.summary || undefined,
      category: item.category || undefined,
    };
  });
}

export function filterTopicsBySourceGroup(topics: HotTopicDto[], sourceGroup: SourceGroup): HotTopicDto[] {
  if (sourceGroup === 'all') {
    return topics;
  }

  return topics.filter((topic) => getSourceGroup(topic.source) === sourceGroup);
}

function getSourceGroup(source: string): SourceGroup {
  if (source.includes('X') || source.includes('Twitter') || source.includes('推特')) {
    return 'tweet';
  }

  if (source.includes('Hacker News') || source.includes('IT之家') || source.includes('RSS') && !isFirstPartySource(source)) {
    return 'news';
  }

  return 'first-party';
}

function isFirstPartySource(source: string): boolean {
  return [
    'OpenAI',
    'Anthropic',
    'Google',
    'DeepMind',
    'Hugging Face',
    'Meta',
    'Microsoft',
    'NVIDIA',
    'ByteDance',
    '字节',
    '可灵',
    'Kling',
  ].some((keyword) => source.includes(keyword));
}

function getSourceCode(source: string): string {
  if (source.includes('X') || source.includes('Twitter')) return 'X';
  if (source.includes('Hacker News')) return 'HN';
  if (source.includes('GitHub')) return 'GH';
  if (source.includes('Product Hunt')) return 'PH';
  if (source.includes('B站') || source.includes('Bilibili')) return 'BZ';

  return source.trim().slice(0, 2).toUpperCase() || 'AI';
}

function getSourceColors(sourceCode: string) {
  if (sourceCode === 'HN') {
    return {
      sourceColor: 'bg-tertiary-fixed text-on-tertiary-fixed',
      avatarColor: 'bg-tertiary-fixed',
    };
  }

  if (sourceCode === 'GH') {
    return {
      sourceColor: 'bg-primary-fixed text-on-primary-fixed-variant',
      avatarColor: 'bg-primary-fixed',
    };
  }

  return {
    sourceColor: 'bg-secondary-container text-on-secondary-container',
    avatarColor: 'bg-secondary-container',
  };
}

function formatAgeMinutes(publishedAt: string, now: Date): string {
  const diffMs = Math.max(0, now.getTime() - new Date(publishedAt).getTime());
  const minutes = Math.max(1, Math.round(diffMs / 60000));

  if (minutes < 60) return `${minutes}分钟前`;

  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}小时前`;

  return `${Math.round(hours / 24)}天前`;
}

function categoryLabel(category: string): string {
  const labels: Record<string, string> = {
    tip: '技巧',
    industry: '行业',
    model: '模型',
    product: '产品',
    'ai-models': '模型',
    'ai-products': '产品',
    paper: '论文',
  };

  return labels[category] || '精选';
}

function scoreTopicFit(item: AiHotItem): number {
  const text = `${item.title} ${item.summary || ''} ${item.category || ''}`;
  let hash = 0;

  for (let index = 0; index < text.length; index += 1) {
    hash = (hash + text.charCodeAt(index) * (index + 1)) % 30;
  }

  return 70 + hash;
}
