import { Header } from '../components/Header';
import { Eye, X, Plus, ImagePlus, Send, MoreVertical, Rocket, Settings2, ChevronDown, Check } from 'lucide-react';
import { cn } from '../lib/utils';
import { useState } from 'react';

const TAGS = ['AI', '效率工具', '职场必备'];

export function Publish() {
  const [publishing, setPublishing] = useState(false);

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-surface-bright relative">
      <Header 
        leftContent={<h1 className="text-h2 font-bold text-primary-container">CreatorWorkbench</h1>}
      />

      <main className="p-xl mb-16 max-w-[1440px] w-full mx-auto overflow-y-auto custom-scrollbar flex-1">
        <div className="grid grid-cols-12 gap-xl">
          {/* Left Column: Content Preview */}
          <div className="col-span-12 lg:col-span-7 flex flex-col gap-lg">
            <div className="flex items-center justify-between">
              <h2 className="text-h1 font-bold text-primary-container flex items-center gap-sm">
                <Eye className="w-6 h-6" />
                内容预览
              </h2>
              <span className="text-caption font-bold text-on-surface-variant bg-surface-container-low px-sm py-xs rounded">草稿已自动保存 14:20</span>
            </div>

            <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm overflow-hidden p-lg space-y-md">
              <div>
                <label className="block text-label-sm font-bold text-on-surface-variant uppercase mb-xs">最终标题</label>
                <input 
                  className="w-full bg-surface-container-low border border-outline-variant rounded px-md py-sm focus:ring-1 focus:ring-primary-container outline-none text-h2 font-bold transition-all" 
                  type="text" 
                  defaultValue="10个提升工作效率的AI工具" 
                />
              </div>
              <div>
                <label className="block text-label-sm font-bold text-on-surface-variant uppercase mb-xs">话题标签</label>
                <div className="flex flex-wrap gap-sm">
                  {TAGS.map(tag => (
                    <span key={tag} className="bg-secondary-container/20 text-secondary px-sm py-xs rounded text-label-md font-bold flex items-center gap-xs cursor-pointer hover:bg-secondary-container/30 transition-colors">
                      #{tag} <X className="w-3.5 h-3.5" />
                    </span>
                  ))}
                  <button className="text-primary-container border border-dashed border-outline-variant px-sm py-xs rounded text-label-md font-bold flex items-center gap-xs hover:border-primary-container hover:bg-surface-container-low transition-all">
                    <Plus className="w-4 h-4" /> 添加
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm p-lg space-y-md">
              <div className="relative group">
                <div className="aspect-video w-full rounded-lg overflow-hidden border border-outline-variant">
                  <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuBZlK3wv7SitIxqUCt5InfNMgqwpInRTNSFJMofx7NA79aZxtftJXkg2UbmEpoIN7RLcF-REAAanO9s3SGWcTL_4eL9ky6BTDfT_g2N9axphysyfKNR9EXZR-ocQcP76JROK7aP269SgrJOgVq9GS-rRy85eKrVgS0U_AJQHBhvXHDBE9WxHb-PLiRQV4YyG6SObv8Z68Tk_E2OWj0gwmD1hSFJD0VtqPREJoEzFQ0s5GzAwf2ctsLAwolKX52mq_c1X_Hsgf4sv2w" className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500" />
                </div>
                <div className="absolute top-sm left-sm bg-primary-container/90 text-white px-sm py-0.5 rounded text-caption font-bold backdrop-blur">封面图</div>
              </div>
              <div className="grid grid-cols-2 gap-md">
                <div className="aspect-square rounded-lg overflow-hidden border border-outline-variant relative group">
                  <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuB_mfgGSYp9UL-1qFfVANG9FIwiru4n-iJ4RT6oWqmasJXRIaggTziK-AwcbzumkwEPLolluKipN6DCAASGceLHYyuCfAdbkZOLMY-8KEwoLVOnYEAXYJ7dnX8QXkPeoAwkMk1XSwx1J7j_hjRwyE33VeMYgrmbzO1H-i0YDDV78N95ZpqvMzpswMEA9IPIT1qKLmKKc3cBmT7G-Q8HviwHNQVFKQQETyq1GXDNU3G-sJbppfkn1kyhm8tSXtXj-VAAdvKrMVMwgDY" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                </div>
                <div className="aspect-square rounded-lg overflow-hidden border border-outline-variant relative group">
                  <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuC6lhiSHe26UZ9bdq4zjRtgSLp0S7DOzcf7qqLDMph9RXoVgqbk7GsRspwF8480e9oUvpfWCwV5c8aUAbfG47-vzYQsCSSZFzoKJbUJLuXcoSFL-IiGG4Sx5zcBGTBi4qBSwefM5hN9Q-kn3kyEguZ1SNUxF2-Y8J3CoppUBUT7YHcjUxLIrI_joHNeyMUcvU89SeJ24INJtaUztRM4CxI6rBwX3JxQn1-AkLL_5Vs33V-yw2vb2jOONY90w37Um0uLdY1BBwIcW-o" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                </div>
                <div className="col-span-2 border-2 border-dashed border-outline-variant rounded-lg p-xl flex flex-col items-center justify-center hover:bg-primary-container/5 hover:border-primary-container transition-all cursor-pointer text-on-surface-variant group">
                  <ImagePlus className="w-10 h-10 mb-sm group-hover:scale-110 transition-transform text-outline" />
                  <p className="text-label-md font-bold">添加更多素材</p>
                  <p className="text-caption text-outline">支持 JPG, PNG, WEBP (最大 10MB)</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Publish Settings */}
          <div className="col-span-12 lg:col-span-5 flex flex-col gap-lg">
            <h2 className="text-h1 font-bold text-primary-container flex items-center gap-sm">
              <Send className="w-6 h-6" />
              发布设置
            </h2>
            <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm p-lg space-y-lg">
              <div>
                <h3 className="text-label-sm font-bold text-on-surface-variant uppercase mb-md">分发平台</h3>
                <div className="space-y-sm">
                  {/* Douyin */}
                  <label className="flex items-center justify-between p-md border border-outline-variant rounded-lg hover:bg-surface-container-low transition-all cursor-pointer">
                    <div className="flex items-center gap-md">
                      <input type="checkbox" defaultChecked className="w-5 h-5 rounded border-outline-variant accent-primary-container cursor-pointer" />
                      <div className="flex items-center gap-sm">
                        <div className="w-8 h-8 rounded bg-red-100 flex items-center justify-center text-red-600 font-bold text-[10px]">抖</div>
                        <span className="text-label-md font-bold">抖音</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-md">
                      <span className="px-sm py-xs bg-emerald-100 text-emerald-800 text-caption font-bold rounded-full">已登录</span>
                      <MoreVertical className="w-5 h-5 text-on-surface-variant" />
                    </div>
                  </label>
                  
                  {/* Xiaohongshu */}
                  <label className="flex items-center justify-between p-md border border-outline-variant rounded-lg hover:bg-surface-container-low transition-all cursor-pointer">
                    <div className="flex items-center gap-md">
                      <input type="checkbox" defaultChecked className="w-5 h-5 rounded border-outline-variant accent-primary-container cursor-pointer" />
                      <div className="flex items-center gap-sm">
                        <div className="w-8 h-8 rounded bg-pink-100 flex items-center justify-center text-pink-600 font-bold text-[10px]">书</div>
                        <span className="text-label-md font-bold">小红书</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-md">
                      <span className="px-sm py-xs bg-emerald-100 text-emerald-800 text-caption font-bold rounded-full">已登录</span>
                      <MoreVertical className="w-5 h-5 text-on-surface-variant" />
                    </div>
                  </label>
                  
                  {/* Video Channel (视频号) */}
                  <label className="flex items-center justify-between p-md border border-outline-variant rounded-lg hover:bg-surface-container-low transition-all cursor-pointer">
                    <div className="flex items-center gap-md opacity-60">
                      <input type="checkbox" className="w-5 h-5 rounded border-outline-variant accent-primary-container cursor-pointer" />
                      <div className="flex items-center gap-sm">
                        <div className="w-8 h-8 rounded bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-[10px]">号</div>
                        <span className="text-label-md font-bold">视频号</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-md">
                      <div className="text-right">
                        <span className="text-caption font-bold text-red-600 block">认证失效</span>
                        <span className="text-caption font-bold text-primary-container hover:underline">去登录</span>
                      </div>
                    </div>
                  </label>

                  {/* Bilibili */}
                  <label className="flex items-center justify-between p-md border border-outline-variant rounded-lg hover:bg-surface-container-low transition-all cursor-pointer">
                    <div className="flex items-center gap-md">
                      <input type="checkbox" defaultChecked className="w-5 h-5 rounded border-outline-variant accent-primary-container cursor-pointer" />
                      <div className="flex items-center gap-sm">
                        <div className="w-8 h-8 rounded bg-blue-500 flex items-center justify-center text-white font-bold text-[10px]">B</div>
                        <span className="text-label-md font-bold">Bilibili</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-md">
                      <span className="px-sm py-xs bg-emerald-100 text-emerald-800 text-caption font-bold rounded-full">已登录</span>
                      <MoreVertical className="w-5 h-5 text-on-surface-variant" />
                    </div>
                  </label>
                </div>
              </div>

              <div className="space-y-md pt-lg border-t border-outline-variant">
                <div className="bg-surface-container-low rounded-lg p-md space-y-sm">
                  <div className="flex justify-between text-body-md">
                    <span className="text-on-surface-variant">同步平台数</span>
                    <span className="font-bold text-primary-container">3 个</span>
                  </div>
                  <div className="flex justify-between text-body-md">
                    <span className="text-on-surface-variant">预估耗时</span>
                    <span className="font-bold text-primary-container">~15s</span>
                  </div>
                </div>

                <button 
                  onClick={() => setPublishing(true)}
                  disabled={publishing}
                  className="w-full bg-primary-container text-white text-h2 font-bold py-md rounded-lg shadow-lg hover:opacity-90 transition-all flex items-center justify-center gap-md active:scale-[0.98]"
                >
                  {publishing ? (
                    <>
                      <Check className="w-6 h-6 animate-pulse" />
                      发布中...
                    </>
                  ) : (
                    <>
                      <Rocket className="w-6 h-6" />
                      确认发布
                    </>
                  )}
                </button>
                <p className="text-center text-caption font-bold text-on-surface-variant px-md">
                  点击“确认发布”即表示您同意我们的<span className="text-primary-container underline cursor-pointer">内容分发规范</span>。
                </p>
              </div>
            </div>

            <div className="bg-surface-container border border-outline-variant rounded-xl p-md flex items-center justify-between cursor-pointer hover:bg-surface-container-high transition-all">
              <div className="flex items-center gap-md text-primary-container">
                <Settings2 className="w-5 h-5" />
                <span className="text-label-md font-bold">高级发布选项 (定时, 定位, 隐私)</span>
              </div>
              <ChevronDown className="w-5 h-5 text-on-surface-variant" />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
