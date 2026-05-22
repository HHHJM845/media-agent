import { Header } from '../components/Header';
import { Search, ChevronRight, Sparkles, CheckCircle2, Flame, Star, Edit } from 'lucide-react';
import { cn } from '../lib/utils';
import { useState } from 'react';

const TOPICS = [
  {
    id: 1,
    title: '2024夏季极简穿搭趋势：为何“老钱风”依然占据主流？',
    source: '抖音',
    sourceCode: 'DY',
    sourceColor: 'bg-secondary-container text-on-secondary-container',
    avatarColor: 'bg-secondary-container',
    time: '10分钟前 抓取',
    hotness: '1.2w',
    ipMatch: 98,
    selected: true,
  },
  {
    id: 2,
    title: '职场人午餐“生命水”：冰美式的社交货币属性分析',
    source: '小红书',
    sourceCode: 'XH',
    sourceColor: 'bg-tertiary-fixed text-on-tertiary-fixed',
    avatarColor: 'bg-tertiary-fixed',
    time: '25分钟前 抓取',
    hotness: '8,540',
    ipMatch: 85,
    selected: true,
  },
  {
    id: 3,
    title: '解构主义建筑美学：如何在家装中运用空间错落感？',
    source: 'B站',
    sourceCode: 'BZ',
    sourceColor: 'bg-primary-fixed text-on-primary-fixed-variant',
    avatarColor: 'bg-primary-fixed',
    time: '1小时前 抓取',
    hotness: '5,200',
    ipMatch: 92,
    selected: true,
  },
  {
    id: 4,
    title: '“数字游民”在巴厘岛的真实生活：是自由还是孤独？',
    source: '抖音',
    sourceCode: 'DY',
    sourceColor: 'bg-secondary-container text-on-secondary-container',
    avatarColor: 'bg-secondary-container',
    time: '2小时前 抓取',
    hotness: '1.1w',
    ipMatch: 74,
    selected: false,
  },
  {
    id: 5,
    title: '沉浸式书桌布置：如何利用灯光营造专注氛围？',
    source: '小红书',
    sourceCode: 'XH',
    sourceColor: 'bg-tertiary-fixed text-on-tertiary-fixed',
    avatarColor: 'bg-tertiary-fixed',
    time: '3小时前 抓取',
    hotness: '4,800',
    ipMatch: 95,
    selected: false,
  },
  {
    id: 6,
    title: 'AI 视频生成的下半场：Sora 之后，我们的核心竞争力在哪？',
    source: 'B站',
    sourceCode: 'BZ',
    sourceColor: 'bg-primary-fixed text-on-primary-fixed-variant',
    avatarColor: 'bg-primary-fixed',
    time: '4小时前 抓取',
    hotness: '9,100',
    ipMatch: 99,
    selected: false,
  },
];

export function HotTopics() {
  const [topics, setTopics] = useState(TOPICS);

  const selectedCount = topics.filter((t) => t.selected).length;
  const selectedAvatars = topics.filter((t) => t.selected).slice(0, 3);

  const toggleSelect = (id: number) => {
    setTopics(topics.map(t => t.id === id ? { ...t, selected: !t.selected } : t));
  };

  const clearSelection = () => {
    setTopics(topics.map(t => ({ ...t, selected: false })));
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
            />
          </div>
          <div className="flex items-center gap-sm">
            <label className="text-label-sm text-on-surface-variant whitespace-nowrap">排序方式:</label>
            <select className="bg-surface-container-low border border-outline-variant rounded font-body-md text-body-md py-2 px-3 outline-none focus:ring-1 focus:ring-primary-container">
              <option>按热度</option>
              <option>按时间</option>
            </select>
          </div>
          <div className="flex items-center gap-sm">
            <label className="text-label-sm text-on-surface-variant whitespace-nowrap">平台来源:</label>
            <div className="flex bg-surface-container-low border border-outline-variant rounded p-1">
              <button className="px-4 py-1 text-label-md bg-white shadow-sm rounded text-primary-container font-bold">全部</button>
              <button className="px-4 py-1 text-label-md text-on-surface-variant hover:text-primary-container transition-colors">抖音</button>
              <button className="px-4 py-1 text-label-md text-on-surface-variant hover:text-primary-container transition-colors">小红书</button>
              <button className="px-4 py-1 text-label-md text-on-surface-variant hover:text-primary-container transition-colors">B站</button>
            </div>
          </div>
        </section>

        <section className="mb-xl bg-surface-container-lowest border border-outline-variant p-lg rounded-xl">
          <div className="flex flex-col md:flex-row items-end gap-md">
            <div className="flex-grow w-full">
              <label className="font-label-md text-label-md text-on-surface-variant block mb-sm">自定义选题</label>
              <input 
                className="w-full bg-surface-container-low border border-outline-variant rounded-lg font-body-lg text-body-lg py-3 px-4 focus:ring-1 focus:ring-primary-container focus:outline-none placeholder:text-outline-variant" 
                placeholder="输入你想创作的主题，让 AI 帮你完善..." 
                type="text" 
              />
            </div>
            <button className="bg-primary-container text-white font-label-md text-label-md px-lg py-3 rounded hover:opacity-90 active:opacity-80 transition-opacity flex items-center gap-2 whitespace-nowrap">
              <Sparkles className="w-5 h-5" />
              用这个话题生成脚本
            </button>
          </div>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter">
          {topics.map(topic => (
            <div 
              key={topic.id}
              className={cn(
                "p-md rounded-xl transition-all relative cursor-pointer border flex flex-col",
                topic.selected 
                  ? "bg-surface-container-lowest border-primary-container border-2 shadow-sm" 
                  : "bg-surface-container-lowest border-outline-variant opacity-80 hover:opacity-100 hover:border-primary-container/50"
              )}
              onClick={() => toggleSelect(topic.id)}
            >
              <div className="flex justify-between items-start mb-md">
                <input 
                  type="checkbox" 
                  checked={topic.selected}
                  onChange={() => toggleSelect(topic.id)}
                  className="w-5 h-5 rounded border-outline-variant accent-primary-container cursor-pointer"
                  onClick={e => e.stopPropagation()}
                />
                <div className="flex items-center gap-sm">
                  <span className={cn("px-2 py-0.5 rounded text-caption font-semibold", topic.sourceColor)}>
                    {topic.source}
                  </span>
                  <span className="text-caption text-on-surface-variant">{topic.time}</span>
                </div>
              </div>
              <h4 className="font-h2 text-h2 mb-md line-clamp-2 min-h-[56px] text-primary-container">
                {topic.title}
              </h4>
              <div className="flex items-center justify-between mt-auto">
                <div className="space-y-1">
                  <div className="flex items-center gap-1 text-error">
                    <Flame className="w-4 h-4" />
                    <span className="font-label-md text-label-md">{topic.hotness} 热度</span>
                  </div>
                  <div className="flex items-center gap-1 text-secondary">
                    <Star className="w-4 h-4" />
                    <span className="font-label-md text-label-md">IP 适配度 {topic.ipMatch}%</span>
                  </div>
                </div>
                <div className="w-12 h-12 rounded-full border-4 border-surface-container flex items-center justify-center text-primary font-bold text-caption relative">
                  <svg className="absolute inset-0 -rotate-90">
                    <circle 
                      className="text-secondary" 
                      cx="24" cy="24" r="20" 
                      fill="transparent" 
                      stroke="currentColor" 
                      strokeWidth="4"
                      strokeDasharray="125.6"
                      strokeDashoffset={125.6 * (1 - topic.ipMatch / 100)}
                    ></circle>
                  </svg>
                  {topic.ipMatch}%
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
          <button className="px-xl py-2.5 bg-primary-container text-white font-label-md text-label-md rounded hover:shadow-lg transition-all active:scale-[0.98] flex items-center gap-2">
            <Edit className="w-5 h-5" />
            用选中话题生成脚本
          </button>
        </div>
      </footer>
    </div>
  );
}
