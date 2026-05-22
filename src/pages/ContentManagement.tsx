import { Header } from '../components/Header';
import { Search, Plus, Filter, ArrowUpDown, PlaySquare, MessageSquare, Image as ImageIcon, Loader2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { useState } from 'react';

const TABS = [
  { id: 'all', label: '全部' },
  { id: 'draft', label: '草稿' },
  { id: 'generating', label: '生成中', badge: 3 },
  { id: 'review', label: '待审核' },
  { id: 'pending', label: '待发布' },
  { id: 'published', label: '已发布' },
];

export function ContentManagement() {
  const [activeTab, setActiveTab] = useState('all');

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
              />
            </div>
            <button className="flex items-center gap-xs px-lg py-2 bg-primary-container text-white rounded font-bold text-label-md hover:opacity-90 transition-opacity whitespace-nowrap">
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
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "py-2 px-md text-label-md transition-colors flex items-center gap-xs whitespace-nowrap",
                  activeTab === tab.id 
                    ? "border-b-2 border-primary-container text-primary-container font-bold" 
                    : "text-on-surface-variant hover:text-primary-container"
                )}
              >
                {tab.label}
                {tab.badge && (
                  <span className="bg-primary-container/10 text-primary-container text-[10px] px-2 py-0.5 rounded font-bold">
                    {tab.badge}
                  </span>
                )}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-sm pr-2 flex-shrink-0">
            <button className="flex items-center gap-xs px-md py-2 border border-outline-variant rounded text-label-sm font-bold hover:bg-surface-container-low transition-colors text-primary-container">
              <Filter className="w-4 h-4" />
              筛选
            </button>
            <button className="flex items-center gap-xs px-md py-2 border border-outline-variant rounded text-label-sm font-bold hover:bg-surface-container-low transition-colors text-primary-container">
              <ArrowUpDown className="w-4 h-4" />
              排序
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-md">
          <div className="bg-surface-container-lowest p-lg rounded border border-outline-variant">
            <p className="text-label-sm text-on-surface-variant uppercase tracking-wider mb-sm">本月发布</p>
            <div className="flex items-baseline gap-sm">
              <h2 className="text-display font-bold text-primary-container">24</h2>
              <span className="text-emerald-600 text-caption font-bold">+12%</span>
            </div>
          </div>
          <div className="bg-surface-container-lowest p-lg rounded border border-outline-variant">
            <p className="text-label-sm text-on-surface-variant uppercase tracking-wider mb-sm">平均阅读</p>
            <div className="flex items-baseline gap-sm">
              <h2 className="text-display font-bold text-primary-container">8.4k</h2>
              <span className="text-emerald-600 text-caption font-bold">+5%</span>
            </div>
          </div>
          <div className="bg-surface-container-lowest p-lg rounded border border-outline-variant">
            <p className="text-label-sm text-on-surface-variant uppercase tracking-wider mb-sm">待处理任务</p>
            <div className="flex items-baseline gap-sm">
              <h2 className="text-display font-bold text-primary-container">07</h2>
              <span className="text-amber-600 text-caption font-bold">需关注</span>
            </div>
          </div>
          <div className="bg-surface-container-lowest p-lg rounded border border-outline-variant">
            <p className="text-label-sm text-on-surface-variant uppercase tracking-wider mb-sm">生成中图像</p>
            <div className="flex items-baseline gap-sm">
              <h2 className="text-display font-bold text-primary-container">12</h2>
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
                <tr className="hover:bg-surface-container transition-colors">
                  <td className="px-lg py-md font-mono text-on-surface-variant">#1024</td>
                  <td className="px-lg py-md">
                    <div className="flex items-center gap-md">
                      <div className="w-10 h-10 rounded bg-surface-container flex-shrink-0 overflow-hidden border border-outline-variant">
                        <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuCJrYLvRFrZcrszRB_dXkYMEw84I-JhuIkHq9crsqQvudFkKRwQ2MRgLtrUCNnd2oz5mahopFjx3zwrxK6GvYUE4kEt1NSvRu1fDvc7X0_5fXZBe0eLCqvG2xdyJfp0IPugHYymZjMYHQcBelNwUT9PRXeHoLQpXN7DFZHanATbMV1BR9Uw9yS9z0emXhq2HH1IrspnZrtd4qNdNyjY-1dAJNsF8Q18FN-_GsWjm88mg0IWHvrpsi5jdrZtE8q5GR8gvqNdYKvBepA" className="w-full h-full object-cover" />
                      </div>
                      <span className="font-medium text-primary-container">2024 AI 趋势分析：生成式革命</span>
                    </div>
                  </td>
                  <td className="px-lg py-md">
                    <span className="px-3 py-1 bg-amber-100 text-amber-800 text-label-sm rounded font-bold">待审核</span>
                  </td>
                  <td className="px-lg py-md text-on-surface-variant">2023-10-25 14:30</td>
                  <td className="px-lg py-md">
                    <div className="flex gap-xs text-on-surface-variant opacity-60">
                      <PlaySquare className="w-4 h-4" />
                      <MessageSquare className="w-4 h-4" />
                      <ImageIcon className="w-4 h-4" />
                    </div>
                  </td>
                  <td className="px-lg py-md text-right">
                    <button className="px-md py-1.5 bg-primary-container text-white rounded font-bold text-label-sm hover:opacity-90 transition-opacity">继续审核</button>
                  </td>
                </tr>

                <tr className="hover:bg-surface-container transition-colors">
                  <td className="px-lg py-md font-mono text-on-surface-variant">#1023</td>
                  <td className="px-lg py-md">
                    <div className="flex items-center gap-md">
                      <div className="w-10 h-10 rounded bg-surface-container flex-shrink-0 overflow-hidden border border-outline-variant">
                        <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuA70KNl_1dJFgwX2t9oF8pZ7hlD4gZrTiqQpXA10nugA2WZ-gWm5SiKpfIsAfGgoYJ5kPe4WyAzv86y05FUD-v-XBpnnYsp0e1h3IXP7KIBFm2m2nmWATCefrG0mL86RtlewUci0pmrgEp_NaSdksDldoGLuU1xUplydZcgdCawdCq-c--fnMKZ88iavSrsv4cr7dpmXs_LhH32aTiL8sncTUxDX5GFH0wBDYsC8llBVtO5JLG8Jbg6SNe3oS32ouNWPo31sGhCzQs" className="w-full h-full object-cover" />
                      </div>
                      <span className="font-medium text-primary-container">极简工作流：如何提高内容产出效率</span>
                    </div>
                  </td>
                  <td className="px-lg py-md">
                    <span className="px-3 py-1 bg-emerald-100 text-emerald-800 text-label-sm rounded font-bold">已发布</span>
                  </td>
                  <td className="px-lg py-md text-on-surface-variant">2023-10-24 09:15</td>
                  <td className="px-lg py-md">
                    <div className="flex gap-xs text-primary-container">
                      <PlaySquare className="w-4 h-4" />
                      <MessageSquare className="w-4 h-4" />
                    </div>
                  </td>
                  <td className="px-lg py-md text-right">
                    <button className="px-md py-1.5 border border-outline-variant text-primary-container rounded font-bold text-label-sm hover:bg-surface-container transition-all">查看数据</button>
                  </td>
                </tr>

                <tr className="hover:bg-surface-container transition-colors">
                  <td className="px-lg py-md font-mono text-on-surface-variant">#1022</td>
                  <td className="px-lg py-md">
                    <div className="flex items-center gap-md">
                      <div className="w-10 h-10 rounded bg-surface-container flex-shrink-0 flex items-center justify-center border border-outline-variant">
                        <Loader2 className="w-5 h-5 text-outline animate-spin" />
                      </div>
                      <span className="font-medium text-primary-container">数字游民生存指南：2024 目的地推荐</span>
                    </div>
                  </td>
                  <td className="px-lg py-md">
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 text-label-sm rounded flex items-center gap-xs w-fit font-bold">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse"></span>
                      生成中
                    </span>
                  </td>
                  <td className="px-lg py-md text-on-surface-variant">2023-10-23 18:00</td>
                  <td className="px-lg py-md">
                    <div className="flex gap-xs text-on-surface-variant opacity-60">
                      <ImageIcon className="w-4 h-4" />
                    </div>
                  </td>
                  <td className="px-lg py-md text-right">
                    <button className="px-md py-1.5 border border-outline-variant text-primary-container rounded font-bold text-label-sm hover:bg-surface-container transition-all">查看进度</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
