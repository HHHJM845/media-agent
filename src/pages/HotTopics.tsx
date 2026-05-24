import { Header } from '../components/Header';
import { Search, ChevronRight, Sparkles, Flame, Star, Edit, RefreshCw, CheckCircle2, ExternalLink, Newspaper } from 'lucide-react';
import { cn } from '../lib/utils';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppState } from '../domain/AppStateContext';
import { createDraftContent } from '../domain/content';
import { createMockScriptFromTopic } from '../domain/workflow';

interface HotTopic {
  id: string | number;
  title: string;
  source: string;
  sourceCode: string;
  sourceColor: string;
  avatarColor: string;
  time: string;
  hotness: string;
  ipMatch: number;
  selected: boolean;
  url?: string;
  summary?: string;
  category?: string;
}

interface AiHotDailyReport {
  date: string;
  lead?: {
    title: string;
    leadParagraph: string;
  } | null;
  sections: Array<{
    label: string;
    items: Array<{
      title: string;
      summary?: string;
      sourceName: string;
      sourceUrl: string;
    }>;
  }>;
}

interface AiHotDailyIndex {
  date: string;
  leadTitle?: string;
}

const TOPICS: HotTopic[] = [
  {
    id: 1,
    title: '开源 Agent 工作流工具正在进入团队协作场景',
    source: 'AI HOT 示例',
    sourceCode: 'AI',
    sourceColor: 'bg-secondary-container text-on-secondary-container',
    avatarColor: 'bg-secondary-container',
    time: '10分钟前 抓取',
    hotness: '工具',
    ipMatch: 94,
    selected: false,
    summary: '从单人命令行工具到团队消息流协作，Agent 工作流正在变成内容生产和研发团队的基础设施。',
    category: 'tip',
  },
  {
    id: 2,
    title: '模型价格和能力数据库成为 AI 应用选型的新入口',
    source: 'Hacker News 热门',
    sourceCode: 'HN',
    sourceColor: 'bg-tertiary-fixed text-on-tertiary-fixed',
    avatarColor: 'bg-tertiary-fixed',
    time: '25分钟前 抓取',
    hotness: '产品',
    ipMatch: 88,
    selected: false,
    summary: '开发者越来越需要集中比较模型上下文、价格、工具调用和多模态能力，模型数据库类产品开始获得关注。',
    category: 'product',
  },
  {
    id: 3,
    title: '扩散语言模型尝试突破文本生成速度瓶颈',
    source: 'Hugging Face Blog',
    sourceCode: 'HF',
    sourceColor: 'bg-primary-fixed text-on-primary-fixed-variant',
    avatarColor: 'bg-primary-fixed',
    time: '1小时前 抓取',
    hotness: '论文',
    ipMatch: 92,
    selected: false,
    summary: '新的扩散式文本生成路线试图用非自回归方式提升吞吐，对于低延迟内容生成链路有潜在价值。',
    category: 'paper',
  },
  {
    id: 4,
    title: 'AI 成本在部分场景超过人工成本的讨论升温',
    source: '行业新闻',
    sourceCode: 'IN',
    sourceColor: 'bg-secondary-container text-on-secondary-container',
    avatarColor: 'bg-secondary-container',
    time: '2小时前 抓取',
    hotness: '行业',
    ipMatch: 84,
    selected: false,
    summary: '企业开始重新评估 token、agent、工作流维护等综合成本，AI 落地从“能不能做”进入“值不值得做”。',
    category: 'industry',
  },
  {
    id: 5,
    title: '多模态生成工具继续向电影和营销制作扩张',
    source: 'X：AI 产品动态',
    sourceCode: 'X',
    sourceColor: 'bg-tertiary-fixed text-on-tertiary-fixed',
    avatarColor: 'bg-tertiary-fixed',
    time: '3小时前 抓取',
    hotness: '行业',
    ipMatch: 90,
    selected: false,
    summary: '视频、图像、脚本和声音工具正在进入更正式的制作流程，创作者需要更稳定的审核和资产管理链路。',
    category: 'industry',
  },
  {
    id: 6,
    title: '新一代图像模型强化角色一致性和编辑能力',
    source: '模型发布',
    sourceCode: 'MD',
    sourceColor: 'bg-primary-fixed text-on-primary-fixed-variant',
    avatarColor: 'bg-primary-fixed',
    time: '4小时前 抓取',
    hotness: '模型',
    ipMatch: 96,
    selected: false,
    summary: '角色一致性、局部编辑和参考图控制仍是图文内容流水线的关键能力，也是人工审核必须保留的原因。',
    category: 'model',
  },
];

const CATEGORY_FILTERS = [
  { label: '全部', value: '' },
  { label: '模型', value: 'ai-models' },
  { label: '产品', value: 'ai-products' },
  { label: '行业', value: 'industry' },
  { label: '论文', value: 'paper' },
  { label: '技巧', value: 'tip' },
];

const SOURCE_FILTERS = [
  { label: '全部', value: 'all' },
  { label: '一手信源', value: 'first-party' },
  { label: '资讯', value: 'news' },
  { label: '推文', value: 'tweet' },
];

export function HotTopics() {
  const [topics, setTopics] = useState(TOPICS);
  const [customTopic, setCustomTopic] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [sourceGroup, setSourceGroup] = useState('all');
  const [loadingTopics, setLoadingTopics] = useState(false);
  const [loadingDaily, setLoadingDaily] = useState(false);
  const [generatingScript, setGeneratingScript] = useState(false);
  const [hotTopicSource, setHotTopicSource] = useState('正在读取 AI HOT...');
  const [dailyReport, setDailyReport] = useState<AiHotDailyReport | null>(null);
  const [dailyIndexes, setDailyIndexes] = useState<AiHotDailyIndex[]>([]);
  const navigate = useNavigate();
  const { contents, saveContent, settings } = useAppState();

  const selectedCount = topics.filter((t) => t.selected).length;
  const selectedAvatars = topics.filter((t) => t.selected).slice(0, 3);

  useEffect(() => {
    void loadHotTopics();
    void loadDaily();
    void loadDailies();
  }, []);

  const aiHotHeaders = settings.apiKeys.aiHot ? { 'X-AIHOT-Key': settings.apiKeys.aiHot } : undefined;

  const loadHotTopics = async (
    searchQuery = query,
    categoryValue = category,
    sourceGroupValue = sourceGroup,
  ) => {
    setLoadingTopics(true);
    setHotTopicSource('正在读取 AI HOT...');

    try {
      const url = new URL('http://localhost:3001/api/hot-topics');
      if (settings.hotSource.endpoint.trim()) {
        url.searchParams.set('endpoint', settings.hotSource.endpoint.trim());
      }
      url.searchParams.set('mode', settings.hotSource.mode);
      url.searchParams.set('take', '50');
      if (settings.hotSource.sinceHours > 0) {
        const since = new Date(Date.now() - settings.hotSource.sinceHours * 60 * 60 * 1000);
        url.searchParams.set('since', since.toISOString());
      }
      if (searchQuery.trim()) {
        url.searchParams.set('q', searchQuery.trim());
      }
      if (categoryValue) {
        url.searchParams.set('category', categoryValue);
      }
      if (sourceGroupValue !== 'all') {
        url.searchParams.set('sourceGroup', sourceGroupValue);
      }

      const response = await fetch(url, {
        headers: aiHotHeaders,
      });
      const payload = await response.json();

      if (!response.ok || !payload.ok) {
        throw new Error(payload.error || 'AI HOT 请求失败');
      }

      setTopics(payload.topics);
      setHotTopicSource('AI HOT 实时热点');
    } catch (error) {
      setTopics(TOPICS);
      setHotTopicSource(`AI HOT 暂不可用，已使用本地示例：${error instanceof Error ? error.message : String(error)}`);
    } finally {
      setLoadingTopics(false);
    }
  };

  const loadDaily = async (date?: string) => {
    setLoadingDaily(true);

    try {
      const url = new URL('http://localhost:3001/api/aihot/daily');
      if (date) {
        url.searchParams.set('date', date);
      }
      const response = await fetch(url, { headers: aiHotHeaders });
      const payload = await response.json();

      if (!response.ok || !payload.ok) {
        throw new Error(payload.error || 'AI HOT 日报请求失败');
      }

      setDailyReport(payload.report);
    } catch {
      setDailyReport(null);
    } finally {
      setLoadingDaily(false);
    }
  };

  const loadDailies = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/aihot/dailies?take=14', { headers: aiHotHeaders });
      const payload = await response.json();

      if (!response.ok || !payload.ok) {
        throw new Error(payload.error || 'AI HOT 日报归档请求失败');
      }

      setDailyIndexes(payload.dailies.items || []);
    } catch {
      setDailyIndexes([]);
    }
  };

  const toggleSelect = (id: string | number) => {
    setTopics(topics.map(t => t.id === id ? { ...t, selected: !t.selected } : t));
  };

  const clearSelection = () => {
    setTopics(topics.map(t => ({ ...t, selected: false })));
  };

  const generateScript = async (topicText?: string) => {
    const selectedTopics = topics.filter((topic) => topic.selected).map((topic) => topic.title);
    const topic = topicText || customTopic.trim() || selectedTopics[0] || '自定义图文选题';
    const draft = createDraftContent(topic, new Date(), contents.length + 1);
    setGeneratingScript(true);

    let content = createMockScriptFromTopic(
      draft,
      { ipAlias: settings.ipAlias, stylePrompt: settings.stylePrompt },
    );

    try {
      const response = await fetch('http://localhost:3001/api/script/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          ipAlias: settings.ipAlias,
          stylePrompt: settings.stylePrompt,
        }),
      });
      const payload = await response.json();

      if (!response.ok || !payload.ok) {
        throw new Error(payload.error || '脚本生成请求失败');
      }

      content = {
        ...draft,
        title: payload.script.title,
        tags: payload.script.tags,
        cover_prompt: payload.script.cover_prompt,
        segments: payload.script.segments,
      };
    } catch {
      content = createMockScriptFromTopic(
        draft,
        { ipAlias: settings.ipAlias, stylePrompt: settings.stylePrompt },
      );
    } finally {
      setGeneratingScript(false);
    }

    saveContent(content);
    navigate(`/editor/${content.id}`);
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-surface-bright relative">
      <Header 
        leftContent={
          <h1 className="text-h2 font-bold text-primary-container">Creator Hub</h1>
        }
        rightContent={
          <div className="relative hidden lg:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant w-5 h-5" />
            <input 
              className="pl-10 pr-4 py-1.5 bg-surface-container-low border border-outline-variant rounded text-body-md w-64 focus:ring-1 focus:ring-primary-container focus:outline-none" 
              placeholder="搜索功能或文档..." 
              type="text" 
            />
          </div>
        }
      />

      <main className="p-xl pb-32 max-w-[1200px] w-full mx-auto overflow-y-auto custom-scrollbar flex-1">
        <div className="mb-xl">
          <nav className="flex items-center space-x-2 text-caption text-on-surface-variant mb-base">
            <span className="hover:text-primary-container transition-colors cursor-pointer">首页</span>
            <ChevronRight className="w-4 h-4" />
            <span className="text-on-surface">热点选题</span>
          </nav>
          <h1 className="font-bold text-h1 text-primary-container">热点选题</h1>
        </div>

        <section className="bg-surface-container-lowest border border-outline-variant p-lg rounded-xl flex flex-wrap items-center gap-lg mb-xl">
          <div className="relative flex-grow min-w-[300px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-outline w-5 h-5" />
            <input 
              className="w-full pl-10 pr-4 py-2 bg-surface-container-low border border-outline-variant rounded font-body-md text-body-md focus:ring-1 focus:ring-primary-container focus:outline-none transition-all" 
              placeholder="搜索热点关键词..." 
              type="text" 
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  void loadHotTopics(query, category, sourceGroup);
                }
              }}
            />
          </div>
          <button
            onClick={() => loadHotTopics(query, category, sourceGroup)}
            className="flex items-center gap-xs px-md py-2 bg-primary-container text-white rounded text-label-md font-bold hover:opacity-90 transition-opacity"
          >
            <RefreshCw className={cn("w-4 h-4", loadingTopics && "animate-spin")} />
            刷新热点
          </button>
        </section>

        <section className="bg-surface-container-lowest border border-outline-variant rounded p-sm mb-lg grid grid-cols-1 xl:grid-cols-2 gap-sm">
          <div className="flex items-center gap-sm bg-surface-container-low border border-outline-variant rounded p-1 overflow-x-auto custom-scrollbar">
            {SOURCE_FILTERS.map((item) => (
              <button
                key={item.value}
                onClick={() => {
                  setSourceGroup(item.value);
                  void loadHotTopics(query, category, item.value);
                }}
                className={cn(
                  "px-lg py-2 rounded text-label-md whitespace-nowrap transition-colors flex-1 min-w-fit",
                  sourceGroup === item.value
                    ? "bg-primary-fixed text-primary-container font-bold shadow-sm"
                    : "text-on-surface-variant hover:text-primary-container hover:bg-surface-container"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-sm bg-surface-container-low border border-outline-variant rounded p-1 overflow-x-auto custom-scrollbar">
            {CATEGORY_FILTERS.map((item) => (
              <button
                key={item.value || 'all'}
                onClick={() => {
                  setCategory(item.value);
                  void loadHotTopics(query, item.value, sourceGroup);
                }}
                className={cn(
                  "px-lg py-2 rounded text-label-md whitespace-nowrap transition-colors flex-1 min-w-fit",
                  category === item.value
                    ? "bg-primary-fixed text-primary-container font-bold shadow-sm"
                    : "text-on-surface-variant hover:text-primary-container hover:bg-surface-container"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </section>

        <div className="mb-md text-caption text-on-surface-variant font-bold">
          {hotTopicSource}
        </div>

        <section className="mb-xl bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden">
          <div className="p-lg border-b border-outline-variant bg-surface-container-low flex flex-col lg:flex-row lg:items-center justify-between gap-md">
            <div className="flex items-start gap-sm">
              <Newspaper className="w-5 h-5 text-primary-container mt-1" />
              <div>
                <h2 className="text-h2 font-bold text-primary-container">AI HOT 日报</h2>
                <p className="text-body-md text-on-surface-variant">
                  {dailyReport?.lead?.title || dailyReport?.date || '读取最新日报'}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-sm">
              {dailyIndexes.slice(0, 5).map((item) => (
                <button
                  key={item.date}
                  onClick={() => void loadDaily(item.date)}
                  className={cn(
                    "px-sm py-xs rounded border text-label-sm font-bold transition-colors",
                    dailyReport?.date === item.date
                      ? "bg-primary-container text-white border-primary-container"
                      : "bg-surface-container-lowest text-on-surface-variant border-outline-variant hover:border-primary-container hover:text-primary-container"
                  )}
                >
                  {item.date.slice(5)}
                </button>
              ))}
              <button
                onClick={() => void loadDaily()}
                className="flex items-center gap-xs px-sm py-xs rounded border border-outline-variant text-label-sm font-bold text-primary-container hover:bg-surface-container transition-colors"
              >
                <RefreshCw className={cn("w-4 h-4", loadingDaily && "animate-spin")} />
                最新日报
              </button>
            </div>
          </div>

          {dailyReport && (
            <div className="p-lg grid grid-cols-1 lg:grid-cols-[1.2fr_2fr] gap-lg">
              <div className="bg-surface-container-low border border-outline-variant rounded-lg p-md">
                <div className="text-caption text-on-surface-variant font-bold mb-xs">{dailyReport.date}</div>
                <h3 className="text-h2 font-bold text-primary-container mb-sm">{dailyReport.lead?.title || 'AI HOT 日报'}</h3>
                {dailyReport.lead?.leadParagraph && (
                  <p className="text-body-md text-on-surface-variant">{dailyReport.lead.leadParagraph}</p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
                {dailyReport.sections.map((section) => (
                  <div key={section.label} className="border border-outline-variant rounded-lg p-md bg-surface-container-lowest">
                    <div className="flex items-center justify-between gap-md mb-sm">
                      <h3 className="text-label-md font-bold text-primary-container">{section.label}</h3>
                      <span className="text-caption text-on-surface-variant">{section.items.length} 条</span>
                    </div>
                    <div className="space-y-sm">
                      {section.items.slice(0, 3).map((item) => (
                        <button
                          key={`${section.label}-${item.title}`}
                          onClick={() => void generateScript(item.title)}
                          className="w-full text-left p-sm rounded bg-surface-container-low hover:bg-surface-container transition-colors"
                        >
                          <div className="text-label-md font-bold text-on-surface line-clamp-2">{item.title}</div>
                          <div className="text-caption text-on-surface-variant truncate">{item.sourceName}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        <section className="mb-xl bg-surface-container-lowest border border-outline-variant p-lg rounded-xl">
          <div className="flex flex-col md:flex-row items-end gap-md">
            <div className="flex-grow w-full">
              <label className="font-label-md text-label-md text-on-surface-variant block mb-sm">自定义选题</label>
              <input 
                className="w-full bg-surface-container-low border border-outline-variant rounded-lg font-body-lg text-body-lg py-3 px-4 focus:ring-1 focus:ring-primary-container focus:outline-none placeholder:text-outline-variant" 
                placeholder="输入你想创作的主题，让 AI 帮你完善..." 
                type="text" 
                value={customTopic}
                onChange={(event) => setCustomTopic(event.target.value)}
              />
            </div>
            <button
              onClick={() => void generateScript(customTopic)}
              disabled={generatingScript}
              className="bg-primary-container text-white font-label-md text-label-md px-lg py-3 rounded hover:opacity-90 active:opacity-80 transition-opacity flex items-center gap-2 whitespace-nowrap"
            >
              <Sparkles className={cn("w-5 h-5", generatingScript && "animate-pulse")} />
              {generatingScript ? '生成中...' : '用这个话题生成脚本'}
            </button>
          </div>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter">
          {topics.map(topic => (
            <div 
              key={topic.id}
              className={cn(
                "rounded border transition-all relative cursor-pointer flex flex-col bg-surface-container-lowest overflow-hidden min-h-[250px]",
                topic.selected 
                  ? "border-primary-container shadow-sm ring-1 ring-primary-container/15" 
                  : "border-outline-variant hover:border-primary-container/60 hover:shadow-sm"
              )}
              onClick={() => toggleSelect(topic.id)}
            >
              <div className="p-md border-b border-outline-variant bg-surface-container-low flex items-center justify-between gap-md">
                <div className="flex items-center gap-sm min-w-0">
                  <div className={cn("w-9 h-9 rounded flex items-center justify-center text-label-sm font-bold shrink-0", topic.avatarColor)}>
                    {topic.sourceCode}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-xs min-w-0">
                      <span className="text-label-md font-bold text-primary-container truncate">{topic.source}</span>
                      {topic.url && (
                        <a
                          href={topic.url}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(event) => event.stopPropagation()}
                          className="text-outline hover:text-primary-container shrink-0"
                          aria-label="打开原文"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                    <span className="text-caption text-on-surface-variant">{topic.time}</span>
                  </div>
                </div>

                <button
                  onClick={(event) => {
                    event.stopPropagation();
                    toggleSelect(topic.id);
                  }}
                  className={cn(
                    "w-9 h-9 rounded border flex items-center justify-center transition-colors shrink-0",
                    topic.selected
                      ? "bg-primary-container border-primary-container text-white"
                      : "bg-surface-container-lowest border-outline-variant text-outline hover:text-primary-container hover:border-primary-container"
                  )}
                  aria-label={topic.selected ? '取消选择热点' : '选择热点'}
                >
                  <CheckCircle2 className="w-5 h-5" />
                </button>
              </div>

              <div className="p-md flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-md mb-sm">
                  <h4 className="font-h2 text-h2 line-clamp-2 text-primary-container">
                    {topic.title}
                  </h4>
                </div>
                {topic.summary && (
                  <p className="text-body-md text-on-surface-variant line-clamp-3 mb-md">
                    {topic.summary}
                  </p>
                )}

                <div className="mt-auto space-y-md">
                  <div className="flex flex-wrap items-center gap-xs">
                    <span className="px-2 py-1 rounded text-caption font-bold bg-surface-container-high text-on-surface-variant">
                      {topic.hotness}
                    </span>
                    <span className="px-2 py-1 rounded text-caption font-bold bg-surface-container-low text-on-surface-variant border border-outline-variant">
                      AI HOT
                    </span>
                  </div>

                  <div className="grid grid-cols-[1fr_auto] gap-md items-end">
                    <div className="space-y-sm">
                      <div className="flex items-center gap-xs text-error">
                    <Flame className="w-4 h-4" />
                        <span className="font-label-md text-label-md">{topic.hotness} 热点</span>
                      </div>
                      <div className="h-2 bg-surface-container-high rounded-full overflow-hidden">
                        <div className="h-full bg-secondary" style={{ width: `${topic.ipMatch}%` }} />
                      </div>
                      <div className="flex items-center gap-xs text-secondary">
                        <Star className="w-4 h-4" />
                        <span className="font-label-md text-label-md">IP 适配度 {topic.ipMatch}%</span>
                      </div>
                    </div>
                    <span className={cn(
                      "px-sm py-xs rounded text-label-sm font-bold border",
                      topic.selected
                        ? "bg-primary-container text-white border-primary-container"
                        : "bg-surface-container-low text-on-surface-variant border-outline-variant"
                    )}>
                      {topic.selected ? '已选' : '待选'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      <footer className="absolute bottom-0 right-0 left-0 h-20 bg-surface-container-lowest border-t border-outline-variant z-50 flex items-center justify-between px-xl shadow-[0_-4px_12px_rgba(0,0,0,0.05)]">
        <div className="flex items-center gap-md">
          <div className="flex -space-x-2">
            {selectedAvatars.map(t => (
              <div key={t.id} className={cn("w-8 h-8 rounded-full border-2 border-white flex items-center justify-center text-[10px] font-bold", t.avatarColor)}>
                {t.sourceCode}
              </div>
            ))}
          </div>
          <p className="font-label-md text-label-md text-on-surface">已选 <span className="text-primary-container font-bold text-lg">{selectedCount}</span> 个话题</p>
        </div>
        <div className="flex items-center gap-md">
          <button 
            onClick={clearSelection}
            className="px-lg py-2.5 border border-primary-container text-primary-container font-label-md text-label-md rounded hover:bg-surface-container transition-colors active:opacity-80"
          >
            清空选择
          </button>
          <button
            onClick={() => void generateScript()}
            disabled={generatingScript}
            className="px-xl py-2.5 bg-primary-container text-white font-label-md text-label-md rounded hover:shadow-lg transition-all active:scale-[0.98] flex items-center gap-2"
          >
            <Edit className="w-5 h-5" />
            {generatingScript ? '生成中...' : '用选中话题生成脚本'}
          </button>
        </div>
      </footer>
    </div>
  );
}
