import { Header } from '../components/Header';
import { Sparkles, CheckCircle2, RefreshCw, Upload, ImageOff, Plus, Send } from 'lucide-react';
import { cn } from '../lib/utils';
import { useState } from 'react';

const CANDIDATES_COVER = [
  { id: 1, src: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDO5SHQWxfZIVgJbv_vH-JVHFRvmESGXV9qNenQsWmsqdQhV6-86hYT_bLgqWPJQ4OZ8nvusF_bz_HIHX8l63LctWOCMpww5lm3cZlgh-V3aSim7oquEvucfkaknAA78jyN-fllo0yHY3HoZKa_FSQarQYtxr2zwBHu8NWck0Ed7XFSXqSkL-POEIMIUGljfs6T8GJreDbj5ZIM6bagjduLedzECfZYWd6uWUIsOKH504kp0YB245NrWLVfr5nUiC1wSuNGRMQcHvg', selected: true },
  { id: 2, src: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD_GrgSQD5eCFmO3KHMAR8S82xK_Zz_fn1LVqUTyqxIZId6ozmXW0CN8DN5Mg5hPZvhOJ6tOEUT4QyUVxZFFBLWZArkjvzucZuEeGFzQmXiZUHH2FZ4V14ewo0-a1xSLWaSKzHl-XNjEccyDYXgh_X-m_PuE2f0AC3-Nqvvglvvb7fzgUC3vovrADEpNuhbSdN2T3UC0iF7kU-N2wieK7Qq2021yEx20o4Mj2X7efDQN7pBZTj9eWYcCGBG6atS46g64Fu5sUNiqQI', selected: false },
  { id: 3, src: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAoPRqoA91mSEwGMMC4YAzf_WvxyihDBAq2NxP4blBy0wQK_w8zQz7uMlV1EN2Lt1ZhZ2GKWH1QHnL-Bx791H9IFJnZCtvG99clrC3CMDmE6AEcL6U0Ll6gBqDBJBD8GUlzrZSwTW2t2dTnJyIOgZQKzXmNIwVmbomzhUYiY3O-iq22DoPSO34bNrpxZdrunGrUSmv_W_-PmDOXBaRO4gOvveB4slXa5i8L42rclXtp_m--etI-S8zXF9RxNifucwdlfrszC27rZkk', selected: false },
];

export function Review() {
  const [coverSelected, setCoverSelected] = useState(1);

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-surface-bright relative">
      <Header 
        leftContent={
          <>
            <h1 className="text-h2 font-bold text-primary-container">配图审核</h1>
            <div className="h-4 w-px bg-outline-variant mx-sm"></div>
            <div className="flex flex-col">
              <span className="text-body-md font-bold">未来实验室：2024 年度报告</span>
              <div className="flex items-center gap-sm">
                <div className="w-32 h-1.5 bg-surface-container-low rounded-full overflow-hidden">
                  <div className="w-1/2 h-full bg-secondary"></div>
                </div>
                <span className="text-caption text-secondary font-bold">已通过 3/6</span>
              </div>
            </div>
          </>
        }
        rightContent={
          <div className="flex gap-sm">
            <button className="px-md py-sm border border-outline text-on-surface font-bold text-label-md rounded hover:bg-surface-container transition-colors">
              保存草稿
            </button>
            <button className="px-md py-sm bg-primary-container text-white font-bold text-label-md rounded hover:opacity-90 transition-all">
              导出
            </button>
          </div>
        }
      />

      <main className="p-xl pb-40 max-w-[1200px] w-full mx-auto overflow-y-auto custom-scrollbar flex-1">
        
        <section className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden shadow-sm mb-lg">
          <div className="p-lg border-b border-outline-variant bg-surface-container-low flex items-center gap-sm">
            <Sparkles className="w-5 h-5 text-primary-container" />
            <h3 className="text-h2 font-bold text-primary-container">封面图</h3>
          </div>
          <div className="flex flex-col md:flex-row">
            <div className="flex-1 p-lg border-r border-outline-variant space-y-md">
              <div>
                <label className="block text-label-sm text-on-surface-variant font-bold uppercase mb-xs">正文文案</label>
                <textarea 
                  className="w-full bg-surface-container-low border border-outline-variant rounded p-sm text-body-md focus:ring-1 focus:ring-primary-container outline-none custom-scrollbar h-24 resize-none" 
                  defaultValue="未来实验室 2024 年度视觉报告。探索人工智能、生物科技与可持续能源的交汇点，揭秘改变人类未来的关键技术路径。"
                />
              </div>
              <div>
                <label className="block text-label-sm text-on-surface-variant font-bold uppercase mb-xs">配图画面描述</label>
                <textarea 
                  className="w-full bg-surface-container-low border border-outline-variant rounded p-sm text-body-md focus:ring-1 focus:ring-primary-container outline-none custom-scrollbar h-24 resize-none" 
                  defaultValue="超现实主义数字艺术，一个发光的莫比乌斯环代表无限循环的科技与自然。色调以深蓝色、青绿色和点状金光为主。极简背景，具有深邃的科技感和未来感。"
                />
              </div>
            </div>
            
            <div className="w-full md:w-[480px] p-lg flex flex-col justify-between">
              <div>
                <label className="block text-label-sm text-on-surface-variant font-bold uppercase mb-md">候选图片</label>
                <div className="grid grid-cols-3 gap-sm mb-lg">
                  {CANDIDATES_COVER.map(img => (
                    <div 
                      key={img.id}
                      onClick={() => setCoverSelected(img.id)}
                      className={cn(
                        "relative group cursor-pointer aspect-square rounded-lg overflow-hidden transition-all",
                        coverSelected === img.id 
                          ? "border-2 border-secondary" 
                          : "border border-outline-variant hover:border-primary-container"
                      )}
                    >
                      <img src={img.src} className="w-full h-full object-cover" />
                      {coverSelected === img.id && (
                        <>
                          <div className="absolute inset-0 bg-secondary/20 flex items-center justify-center">
                            <CheckCircle2 className="w-6 h-6 text-white" />
                          </div>
                          <div className="absolute bottom-0 left-0 right-0 bg-secondary text-white text-[10px] text-center py-0.5 font-bold">
                            已选择
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="flex flex-wrap items-center justify-between gap-md mt-auto">
                <div className="flex gap-sm">
                  <button className="flex items-center gap-xs px-md py-sm bg-primary-container text-white rounded font-bold text-label-md hover:opacity-90 transition-all active:scale-95">
                    <RefreshCw className="w-[18px] h-[18px]" />
                    <span>重新生成</span>
                  </button>
                  <select className="bg-surface-container-low border border-outline-variant rounded px-sm text-label-md focus:ring-1 focus:ring-primary-container outline-none">
                    <option>GPT Image 2</option>
                    <option>Nano Banana 2</option>
                  </select>
                </div>
                <div className="flex items-center gap-md">
                  <button className="p-sm text-on-surface-variant hover:text-primary-container transition-colors">
                    <Upload className="w-5 h-5" />
                  </button>
                  <div className="flex items-center gap-xs bg-surface-container rounded-full p-1 border border-outline-variant">
                    <button className="px-4 py-1.5 rounded-full text-label-sm transition-all bg-secondary text-white shadow-sm font-bold">通过</button>
                    <button className="px-4 py-1.5 rounded-full text-label-sm transition-all text-on-surface-variant hover:bg-surface-container-high font-bold">不通过</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="flex items-center justify-between mb-md pt-lg">
          <h3 className="text-h2 font-bold text-primary-container">段落配图审核</h3>
          <span className="text-label-sm text-on-surface-variant font-medium">共 5 个段落</span>
        </div>

        <section className="space-y-lg">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden flex flex-col md:flex-row hover:shadow-md transition-shadow">
            <div className="flex-1 p-lg border-r border-outline-variant space-y-md">
              <div className="flex items-center gap-sm mb-xs">
                <span className="w-6 h-6 rounded bg-primary-container text-white text-label-sm flex items-center justify-center font-bold">01</span>
                <label className="text-label-sm text-on-surface-variant font-bold uppercase">正文文案</label>
              </div>
              <textarea 
                className="w-full bg-surface-container-low border border-outline-variant rounded p-sm text-body-md outline-none custom-scrollbar h-20 resize-none focus:ring-1 focus:ring-primary-container"
                defaultValue="生成式人工智能正在重塑数字内容的边界。在过去的一年里，我们见证了从单纯的文本生成到多模态交互的巨大飞跃，AI 已经成为创作者不可或缺的协作者。"
              />
              <label className="block text-label-sm text-on-surface-variant font-bold uppercase mt-md mb-xs">配图画面描述</label>
              <textarea 
                className="w-full bg-surface-container-low border border-outline-variant rounded p-sm text-body-md outline-none custom-scrollbar h-16 resize-none focus:ring-1 focus:ring-primary-container"
                defaultValue="人类手指与机器人手指轻轻触碰，指尖产生微弱的蓝色电火花。背景是模糊的代码流和柔和的白光。"
              />
            </div>
            
            <div className="w-full md:w-[480px] p-lg flex flex-col justify-between">
              <div>
                <div className="grid grid-cols-3 gap-sm mb-lg">
                  <div className="relative aspect-square rounded-lg border border-outline-variant overflow-hidden group cursor-pointer hover:border-primary-container transition-all">
                    <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuCk8TmpDJyCYXzgEgc8pWFju0HJvKU7JsnDmYAWy5NskKb8t9yTwCZq6_g2P0P2wfCa9Pk_HyV7_sezaNUpW_pCc6LYB06sGby2ueiKT0o9KhxQoVZYyP9i8VsK6wYfAj_dKP4AzBPolM5it3FBt3HYcWywmMSdwBmtWG4yPDrc1igFivq31BIDCYUmqBvaGrGc2zflAz3AOIAXiKgxrKdpK0ZhlzEqSvaYwWd3snbDfeY6LFfTHcz0oZnheshBIknNp-0v43c3ViE" className="w-full h-full object-cover opacity-60" />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="bg-white text-primary-container text-[10px] px-2 py-1 rounded font-bold">选择</span>
                    </div>
                  </div>
                  <div className="relative aspect-square rounded-lg border-2 border-secondary overflow-hidden">
                    <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuAAcRmwnWWGrjlyuthefWx52O-BjiLs5oagkhVqm6LbFzZpkJJ8pZdnz7_rqaH5RW6JfIxI86AKjetteYlvfUbvtuxdlYGuIXEuPRA5RtoZ8DCwVZFmTFyxElaWK-V5nceTR-Gy_aEwyhLXYCTZGiBPz7N3lf5S7NxtpM8LDRs4eLxesdy3p3jAziiJKfL0fOnRSN_Naj1BdgBocTvopgrJb6C8ePO5xNi7WhsxWc-Km2nC1Sw8VL0mot8gSEz021hxU39zeZqjd5I" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-secondary/10 flex items-center justify-center">
                      <CheckCircle2 className="w-6 h-6 text-white" />
                    </div>
                  </div>
                  <div className="relative aspect-square rounded-lg border border-outline-variant overflow-hidden bg-surface-container flex flex-col items-center justify-center gap-2">
                    <ImageOff className="w-6 h-6 text-outline" />
                    <span className="text-[10px] text-on-surface-variant">生成失败</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between gap-md mt-auto">
                <button className="flex items-center gap-xs px-md py-sm bg-surface-container-high text-on-surface font-bold text-label-md rounded hover:bg-surface-dim transition-all">
                  <RefreshCw className="w-[18px] h-[18px]" />
                  重新生成
                </button>
                <div className="flex items-center gap-xs bg-surface-container rounded-full p-1 border border-outline-variant">
                  <button className="px-4 py-1.5 rounded-full text-label-sm transition-all bg-secondary text-white shadow-sm font-bold">通过</button>
                  <button className="px-4 py-1.5 rounded-full text-label-sm transition-all text-on-surface-variant hover:bg-surface-container-high font-bold">不通过</button>
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden flex flex-col md:flex-row hover:shadow-md transition-shadow">
            <div className="flex-1 p-lg border-r border-outline-variant space-y-md">
              <div className="flex items-center gap-sm mb-xs">
                <span className="w-6 h-6 rounded bg-primary-container text-white text-label-sm flex items-center justify-center font-bold">02</span>
                <label className="text-label-sm text-on-surface-variant font-bold uppercase">正文文案</label>
              </div>
              <textarea 
                className="w-full bg-surface-container-low border border-outline-variant rounded p-sm text-body-md outline-none custom-scrollbar h-20 resize-none focus:ring-1 focus:ring-primary-container"
                defaultValue="可持续能源不仅是环境的需求，更是未来经济增长的核心动力。通过智能电网与新型储能技术，我们正在构建一个更加清洁的电力基座。"
              />
              <label className="block text-label-sm text-on-surface-variant font-bold uppercase mt-md mb-xs">配图画面描述</label>
              <textarea 
                className="w-full bg-surface-container-low border border-outline-variant rounded p-sm text-body-md outline-none custom-scrollbar h-16 resize-none focus:ring-1 focus:ring-primary-container"
                defaultValue="航拍视角下的现代光伏发电场，排列整齐的蓝色电池板在大地上形成有节奏的几何图案。清晨的阳光照射下，反射出明亮的光辉。"
              />
            </div>
            
            <div className="w-full md:w-[480px] p-lg flex flex-col justify-between">
              <div>
                <div className="grid grid-cols-3 gap-sm mb-lg">
                  <div className="relative aspect-square rounded-lg border border-outline-variant overflow-hidden group cursor-pointer hover:border-primary-container transition-all">
                    <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuCE4rolw-zf0yCrIw1OBBHYDGQ2VeQLyR2Zhyqptb3v9hL0kokBxKalFNMGB5s4LGPLvY3ACWwCzJwuCGDCTJxbxdLmb91yIBF8AO1-VSMJz-SngTkokdzbBbt4xUre1ls7cATB-u8g35RAiLYPmdQoTPTTdI_rT647_Z5zEQaI_ZKMifKztNvuJU7-bEw4IKW-8dVhRmh9UvCZTrlirh4Kgccm9yrZVI-v0_mxVkfwFh7JZZlNKrjvUkHUA6GO5XGY3s5wO3552HU" className="w-full h-full object-cover" />
                  </div>
                  <div className="relative aspect-square rounded-lg border border-outline-variant overflow-hidden group cursor-pointer hover:border-primary-container transition-all">
                    <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuDdYhNIU4xuQ1R-AHWQzytUxFC8BCTYjYeDtbKZQ7lfx3iontpAQ98aX7bR36YXmqbJkXDtIKJMlpJaD2tyVkSYUFEZR4-ZJkwi4vq7GM8hI3XJ0mIXsl8HChZKp7drnVZ0DWoZKpvf3NkRTAkfm4u-jHmRXDFDLkD95wqoZr_pCY8-73p-RcWD4yM7HzDBnEGjpottfys8dMuc3KOZOkUGM2eSGW9eBRx4x4fGO79KtkKvp9sC0tvnJhmAhgm6-1hIBnAwHkTarFM" className="w-full h-full object-cover" />
                  </div>
                  <div className="relative aspect-square rounded-lg border border-outline-variant overflow-hidden bg-surface-container flex items-center justify-center cursor-pointer hover:border-primary-container transition-all">
                    <Plus className="w-10 h-10 text-outline" />
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between gap-md mt-auto">
                <button className="flex items-center gap-xs px-md py-sm bg-surface-container-high text-on-surface font-bold text-label-md rounded hover:bg-surface-dim transition-all">
                  <RefreshCw className="w-[18px] h-[18px]" />
                  重新生成
                </button>
                <div className="flex items-center gap-xs bg-surface-container rounded-full p-1 border border-outline-variant">
                  <button className="px-4 py-1.5 rounded-full text-label-sm transition-all text-on-surface-variant hover:bg-surface-container-high font-bold">通过</button>
                  <button className="px-4 py-1.5 rounded-full text-label-sm transition-all bg-tertiary-container text-on-tertiary-container font-bold shadow-inner">待审核</button>
                </div>
              </div>
            </div>
          </div>
        </section>

      </main>

      <div className="absolute bottom-0 right-0 left-0 bg-white/80 backdrop-blur-md border-t border-outline-variant p-md flex justify-center items-center z-50 h-24">
        <div className="max-w-[1200px] w-full px-lg flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-label-sm text-on-surface-variant font-bold mb-1">审核状态统计</span>
            <div className="flex gap-md">
              <div className="flex items-center gap-xs">
                <div className="w-2 h-2 rounded-full bg-secondary"></div>
                <span className="text-caption font-bold">已通过: 3</span>
              </div>
              <div className="flex items-center gap-xs">
                <div className="w-2 h-2 rounded-full bg-tertiary-container"></div>
                <span className="text-caption font-bold text-on-tertiary-container">待审核: 2</span>
              </div>
              <div className="flex items-center gap-xs">
                <div className="w-2 h-2 rounded-full bg-error"></div>
                <span className="text-caption font-bold text-error">未通过: 1</span>
              </div>
            </div>
          </div>
          <button className="px-xl py-3 bg-primary-container text-white text-h2 font-bold rounded-full flex items-center gap-md shadow-xl hover:shadow-2xl hover:scale-[1.02] active:scale-95 transition-all">
            <span>全部审核完成，去发布</span>
            <Send className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
}
