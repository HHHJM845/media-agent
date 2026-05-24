import { Header } from '../components/Header';
import { Search, Plus, ArrowUpDown, PlaySquare, MessageSquare, Image as ImageIcon } from 'lucide-react';
import { cn } from '../lib/utils';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppState } from '../domain/AppStateContext';
import { ContentItem, ContentStatus } from '../domain/content';
import { ContentSort, ContentStatusFilter, filterAndSortContents, getContentStats } from '../domain/contentManagement';

const TABS = [
  { id: 'all', label: '全部' },
  { id: 'draft', label: '草稿' },
  { id: 'generating_images', label: '配图中' },
  { id: 'pending_review', label: '待审核' },
  { id: 'pending_publish', label: '待发布' },
  { id: 'published', label: '已发布' },
];

const STATUS_LABELS: Record<ContentStatus, string> = {
  draft: '草稿',
  generating_images: '配图中',
  pending_review: '待审核',
  pending_publish: '待发布',
  published: '已发布',
};

export function ContentManagement() {
  const [activeTab, setActiveTab] = useState<ContentStatusFilter>('all');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<ContentSort>('newest');
  const navigate = useNavigate();
  const { contents } = useAppState();
  const filteredContents = filterAndSortContents(contents, { query, status: activeTab, sort });
  const stats = getContentStats(contents);

  const openContent = (content: ContentItem) => {
    if (content.status === 'pending_review') {
      navigate(`/review/${content.id}`);
      return;
    }

    if (content.status === 'pending_publish' || content.status === 'published') {
      navigate(`/publish/${content.id}`);
      return;
    }

    navigate(`/editor/${content.id}`);
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-surface-bright pb-16 overflow-y-auto">
      <Header 
        leftContent={
          <h1 className="text-h2 font-bold text-primary-container">内容管理总览</h1>
        }
        rightContent={
          <>
            <div className="hidden md:flex bg-surface-container-low px-md py-2 justify-center rounded border border-outline-variant items-center gap-sm w-[320px]">
              <Search className="w-5 h-5 text-outline" />
              <input 
                className="bg-transparent border-none focus:ring-0 text-body-md w-full placeholder-on-surface-variant/50 outline-none" 
                placeholder="搜索标题或序列号..." 
                type="text" 
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
            <button
              onClick={() => navigate('/hot-topics')}
              className="flex items-center gap-xs px-lg py-2 bg-primary-container text-white rounded font-bold text-label-md hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              <Plus className="w-5 h-5" />
              新建内容
            </button>
            <div className="w-px h-6 bg-outline-variant mx-2"></div>
          </>
        }
      />
      
      <div className="p-lg space-y-lg max-w-[1200px] w-full mx-auto">
        <div className="bg-surface-container-lowest rounded border border-outline-variant p-2 flex items-center justify-between overflow-x-auto custom-scrollbar">
          <div className="flex items-center gap-md px-2 flex-shrink-0">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as ContentStatusFilter)}
                className={cn(
                  "py-2 px-md text-label-md transition-colors flex items-center gap-xs whitespace-nowrap",
                  activeTab === tab.id 
                    ? "border-b-2 border-primary-container text-primary-container font-bold" 
                    : "text-on-surface-variant hover:text-primary-container"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-sm pr-2 flex-shrink-0">
            <label className="flex items-center gap-xs px-md py-2 border border-outline-variant rounded text-label-sm font-bold hover:bg-surface-container-low transition-colors text-primary-container">
              <ArrowUpDown className="w-4 h-4" />
              <select
                className="bg-transparent outline-none cursor-pointer"
                value={sort}
                onChange={(event) => setSort(event.target.value as ContentSort)}
              >
                <option value="newest">最新优先</option>
                <option value="oldest">最早优先</option>
                <option value="title">按标题</option>
              </select>
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-md">
          <div className="bg-surface-container-lowest p-lg rounded border border-outline-variant">
            <p className="text-label-sm text-on-surface-variant uppercase tracking-wider mb-sm">全部内容</p>
            <div className="flex items-baseline gap-sm">
              <h2 className="text-display font-bold text-primary-container">{stats.total}</h2>
              <span className="text-on-surface-variant text-caption font-bold">本地</span>
            </div>
          </div>
          <div className="bg-surface-container-lowest p-lg rounded border border-outline-variant">
            <p className="text-label-sm text-on-surface-variant uppercase tracking-wider mb-sm">已发布</p>
            <div className="flex items-baseline gap-sm">
              <h2 className="text-display font-bold text-primary-container">{stats.published}</h2>
              <span className="text-emerald-600 text-caption font-bold">完成</span>
            </div>
          </div>
          <div className="bg-surface-container-lowest p-lg rounded border border-outline-variant">
            <p className="text-label-sm text-on-surface-variant uppercase tracking-wider mb-sm">待处理任务</p>
            <div className="flex items-baseline gap-sm">
              <h2 className="text-display font-bold text-primary-container">{String(stats.waiting).padStart(2, '0')}</h2>
              <span className="text-amber-600 text-caption font-bold">需关注</span>
            </div>
          </div>
          <div className="bg-surface-container-lowest p-lg rounded border border-outline-variant">
            <p className="text-label-sm text-on-surface-variant uppercase tracking-wider mb-sm">生成中图像</p>
            <div className="flex items-baseline gap-sm">
              <h2 className="text-display font-bold text-primary-container">{stats.generating}</h2>
              <span className="animate-pulse text-primary-container text-caption font-bold">处理中...</span>
            </div>
          </div>
        </div>

        <div className="bg-surface-container-lowest rounded border border-outline-variant overflow-hidden">
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead className="bg-surface-container-low border-b border-outline-variant">
                <tr>
                  <th className="px-lg py-sm text-label-sm text-on-surface-variant uppercase">序号</th>
                  <th className="px-lg py-sm text-label-sm text-on-surface-variant uppercase">内容标题</th>
                  <th className="px-lg py-sm text-label-sm text-on-surface-variant uppercase">当前状态</th>
                  <th className="px-lg py-sm text-label-sm text-on-surface-variant uppercase">创建时间</th>
                  <th className="px-lg py-sm text-label-sm text-on-surface-variant uppercase">分发平台</th>
                  <th className="px-lg py-sm text-label-sm text-on-surface-variant uppercase text-right">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant text-body-md">
                {filteredContents.length === 0 ? (
                  <tr>
                    <td className="px-lg py-xl text-center text-on-surface-variant" colSpan={6}>
                      暂无内容，点击右上角“新建内容”开始一条流水线。
                    </td>
                  </tr>
                ) : filteredContents.map((content) => (
                  <tr key={content.id} className="hover:bg-surface-container transition-colors">
                    <td className="px-lg py-md font-mono text-on-surface-variant">#{content.id}</td>
                    <td className="px-lg py-md">
                      <div className="flex items-center gap-md">
                        <div className="w-10 h-10 rounded bg-surface-container flex-shrink-0 flex items-center justify-center border border-outline-variant overflow-hidden">
                          {content.cover_image?.candidates[0]?.src ? (
                            <img src={content.cover_image.candidates[0].src} className="w-full h-full object-cover" />
                          ) : (
                            <ImageIcon className="w-5 h-5 text-outline" />
                          )}
                        </div>
                        <span className="font-medium text-primary-container">{content.title || content.topic}</span>
                      </div>
                    </td>
                    <td className="px-lg py-md">
                      <span className="px-3 py-1 bg-amber-100 text-amber-800 text-label-sm rounded font-bold">{STATUS_LABELS[content.status]}</span>
                    </td>
                    <td className="px-lg py-md text-on-surface-variant">{new Date(content.created_at).toLocaleString()}</td>
                    <td className="px-lg py-md">
                      <div className="flex gap-xs text-on-surface-variant opacity-60">
                        <PlaySquare className="w-4 h-4" />
                        <MessageSquare className="w-4 h-4" />
                        <ImageIcon className="w-4 h-4" />
                      </div>
                    </td>
                    <td className="px-lg py-md text-right">
                      <button
                        onClick={() => openContent(content)}
                        className="px-md py-1.5 bg-primary-container text-white rounded font-bold text-label-sm hover:opacity-90 transition-opacity"
                      >
                        继续处理
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
