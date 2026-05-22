import { Header } from '../components/Header';
import { Wand2, X, Plus, Trash2, RefreshCw, ImagePlus, PlusCircle, ArrowRight, Palette } from 'lucide-react';
import { useState } from 'react';

const PARAGRAPHS = [
  {
    id: 1,
    content: '当第一台计算机诞生时，我们从未想象过它会进化成今天的样子。AI不仅是一个工具，它是我们认知的延伸，是我们通向未来的数字阶梯。今天，我们将探讨这种深层的共生关系。',
    visualDesc: '展示一台黑白复古电脑缓慢过渡到现代超薄显示屏的延时摄影，背景由黑暗转为明亮的数字光流。',
    img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBhqIvh2YnkafiUatD_51kWwdLzTSPsK8vsAwOG2tf7f6geSighPPu1sBVtB-Q7-Tw-ObAtwQ9SO3Qj38SqlseG71085kLq1sBJiBPHN4iyMK1f1yQ3Rmjhd1vLJh9pJajk4tRTu4EH0HHuDLVvGEWPl1P9Gg7QoxdvU5fhoovR2Mo7UslnnMNPEruc2lp3mZKvLddg8GNEGpXeOROJNHzuZXhJLDrnVW_FYgZUdTWK2mw9z7UN63zqdUkUcjx3FKcIMqBf7STYvyg',
  },
  {
    id: 2,
    content: '在医疗领域，AI正在帮助我们解码生命最深处的秘密。蛋白质折叠、药物研发，曾经需要几十年的研究，现在仅需数小时。这不仅仅是速度的提升，更是生命质量的飞跃。',
    visualDesc: 'DNA双螺旋结构以复杂的3D几何形态展开，无数发光的节点在结构间跃动，呈现一种科学与艺术结合的美感。',
    img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBEiYa9vg6wJJHkL-7CAPBqupAVOsxS-oD7fx2BFGiHSqwCJF0v4MGmMfskvPg_p4ljVuGDMl34-mjKkUS5jnjwI08DU7FrPaqVDFRhCpPRIg_Xc6s3sNHInBATBlYR9vfdqzDy7VDsfCWXSnIiZOolwoIrfgjX6XXpltI3qs5ZAP1rTgp9_bqO9Er_ra4ezJTBwC8lyQkXTnnbu7ammcQObxzDKlMOmNWef87iu_3-VqpE0M_izuIognDpcbG5_4Nd-zXaSkHks7o',
  }
];

export function Editor() {
  const [title, setTitle] = useState('探索未来的数字生活：AI与人类的协同进化');

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-surface-bright relative">
      <Header 
        leftContent={<h1 className="text-h2 font-bold text-primary-container">CreatorWorkbench</h1>}
        rightContent={
          <>
            <button className="flex items-center gap-xs px-md py-sm rounded border border-outline-variant hover:bg-surface-container transition-colors text-label-md font-bold text-primary-container">
              <Wand2 className="w-[18px] h-[18px]" />
              重新生成整篇
            </button>
            <div className="w-px h-6 bg-outline-variant mx-sm"></div>
          </>
        }
      />

      <main className="flex-1 overflow-y-auto custom-scrollbar">
        <div className="max-w-[1000px] mx-auto py-xl px-lg pb-32">
          
          <section className="mb-xl space-y-md">
            <div className="group relative">
              <input 
                className="w-full bg-transparent border-none p-0 text-display font-bold focus:ring-0 text-primary-container placeholder:text-outline-variant outline-none" 
                placeholder="请输入脚本标题..." 
                type="text" 
                value={title}
                onChange={e => setTitle(e.target.value)}
              />
              <div className="absolute bottom-0 left-0 w-full h-[2px] bg-primary-container scale-x-0 group-focus-within:scale-x-100 transition-transform origin-left"></div>
            </div>
            
            <div className="flex flex-wrap items-center gap-md">
              {['人工智能', '未来主义', '科技趋势'].map(tag => (
                <div key={tag} className="flex items-center gap-xs px-sm py-xs bg-surface-container-highest text-on-surface-variant rounded text-label-sm">
                  # {tag}
                  <button className="hover:bg-on-surface-variant/10 rounded-full p-[2px] transition-colors">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              <button className="flex items-center gap-xs px-sm py-xs border border-dashed border-outline-variant text-on-surface-variant rounded text-label-sm hover:border-primary-container hover:text-primary-container transition-colors">
                <Plus className="w-3.5 h-3.5" />
                添加标签
              </button>
            </div>
            
            <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-lg">
              <h2 className="font-bold text-label-md text-on-surface-variant flex items-center gap-sm mb-sm">
                <Palette className="w-5 h-5" />
                封面图画面描述
              </h2>
              <textarea 
                className="w-full h-24 p-md bg-surface-container-low border border-outline-variant rounded-lg font-body-md text-body-md focus:ring-1 focus:ring-primary-container focus:outline-none transition-all resize-none outline-none" 
                placeholder="描述视频的整体视觉基调..."
                defaultValue="极简主义未来风格，充满赛博朋克感的蓝紫色调环境，一个半透明的数字人类轮廓在发光的电路板前沉思，柔和的电影感光效。"
              />
            </div>
          </section>

          <div className="space-y-lg">
            {PARAGRAPHS.map((p, idx) => (
              <article key={p.id} className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow group">
                <div className="flex justify-between items-center px-lg py-md bg-surface-container-low border-b border-outline-variant">
                  <div className="flex items-center gap-sm">
                    <span className="w-2 h-2 rounded-full bg-primary-container"></span>
                    <span className="text-label-sm font-bold text-primary-container uppercase tracking-wider">第 {String(idx + 1).padStart(2, '0')} 段</span>
                  </div>
                  <div className="flex items-center gap-md opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="text-primary-container hover:underline text-label-sm flex items-center gap-xs">
                      <RefreshCw className="w-4 h-4" />重写本段
                    </button>
                    <button className="text-error hover:underline text-label-sm flex items-center gap-xs">
                      <Trash2 className="w-4 h-4" />删除
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-5 gap-0">
                  <div className="lg:col-span-3 p-lg border-b lg:border-b-0 lg:border-r border-outline-variant">
                    <label className="block text-label-sm font-bold text-on-surface-variant uppercase mb-md">正文文案</label>
                    <textarea 
                      className="w-full h-40 bg-surface-container-low border border-outline-variant rounded-lg p-md focus:ring-1 focus:ring-primary-container focus:outline-none text-body-md font-body-md leading-relaxed resize-none transition-all outline-none" 
                      placeholder="输入本段的口播稿或字幕内容..."
                      defaultValue={p.content}
                    />
                  </div>
                  <div className="lg:col-span-2 p-lg">
                    <label className="block text-label-sm font-bold text-on-surface-variant uppercase mb-md">配图描述与预览</label>
                    <div className="space-y-md">
                      <textarea 
                        className="w-full h-24 bg-surface-container-low border border-outline-variant rounded-lg p-md focus:ring-1 focus:ring-primary-container focus:outline-none text-body-md font-body-md text-on-surface-variant italic resize-none outline-none" 
                        placeholder="描述视觉画面..."
                        defaultValue={p.visualDesc}
                      />
                      <div className="aspect-video bg-surface-container-low rounded-lg border border-outline-variant overflow-hidden relative group/img">
                        <img className="w-full h-full object-cover transition-transform duration-300 group-hover/img:scale-105" src={p.img} />
                        <div className="absolute inset-0 bg-primary-container/40 flex items-center justify-center opacity-0 group-hover/img:opacity-100 transition-opacity cursor-pointer">
                          <button className="px-md py-sm bg-white text-primary-container rounded-lg font-bold text-label-md shadow-lg flex items-center gap-sm">
                            <ImagePlus className="w-[18px] h-[18px]" />更换画面
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <button className="w-full mt-lg py-xl border-2 border-dashed border-outline-variant rounded-xl flex items-center justify-center gap-sm text-on-surface-variant hover:border-primary-container hover:text-primary-container hover:bg-surface-container transition-all group">
            <PlusCircle className="w-7 h-7 group-hover:scale-110 transition-transform" />
            <span className="text-label-md font-bold">添加新段落</span>
          </button>
        </div>
      </main>

      <footer className="absolute bottom-0 right-0 left-0 bg-surface-container-lowest border-t border-outline-variant p-md flex justify-between items-center z-40">
        <div className="flex items-center gap-md px-lg">
          <span className="text-body-md text-on-surface-variant">共 2 个段落 · 预计视频时长 00:45</span>
          <div className="w-px h-4 bg-outline-variant"></div>
          <span className="text-caption text-outline italic">最后保存于: 2023-11-24 10:20:15</span>
        </div>
        <div className="flex items-center gap-md px-lg">
          <button className="px-xl py-sm border border-primary-container text-primary-container rounded-lg font-bold text-label-md hover:bg-surface-container-low transition-all">
            存为草稿
          </button>
          <button className="px-xl py-sm bg-primary-container text-white rounded-lg font-bold text-label-md hover:shadow-lg transition-all active:scale-[0.98] flex items-center gap-sm">
            确认脚本，开始配图
            <ArrowRight className="w-[18px] h-[18px]" />
          </button>
        </div>
      </footer>
    </div>
  );
}
