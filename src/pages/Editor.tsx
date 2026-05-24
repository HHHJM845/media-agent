import { Header } from '../components/Header';
import { Wand2, X, Plus, Trash2, RefreshCw, ImagePlus, PlusCircle, ArrowRight, Palette } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppState } from '../domain/AppStateContext';
import { applyMockImageGeneration } from '../domain/workflow';
import { ImageGroup, ScriptSegment } from '../domain/content';
import {
  addScriptTag,
  addSegmentAfterLast,
  deleteSegment,
  regenerateScript,
  removeScriptTag,
  rewriteSegment,
} from '../domain/scriptEditing';

interface ScriptResponsePayload {
  ok: boolean;
  script?: {
    title: string;
    tags: string[];
    cover_prompt: string;
    segments: ScriptSegment[];
  };
  segment?: ScriptSegment;
  error?: string;
}

interface BatchImageGenerationPayload {
  ok: boolean;
  status?: 'pending_review';
  cover_image?: ImageGroup;
  segments?: Array<{ index: number; image_prompt: string; image_group: ImageGroup }>;
  error?: string;
}

export function Editor() {
  const { contentId } = useParams();
  const navigate = useNavigate();
  const { getContent, saveContent, settings } = useAppState();
  const content = getContent(contentId);
  const [title, setTitle] = useState(content?.title || '');
  const [newTag, setNewTag] = useState('');

  useEffect(() => {
    setTitle(content?.title || '');
  }, [content?.id, content?.title]);

  if (!content) {
    return (
      <div className="flex-1 flex flex-col min-h-0 bg-surface-bright">
        <Header leftContent={<h1 className="text-h2 font-bold text-primary-container">脚本编辑</h1>} />
        <div className="p-xl text-on-surface-variant">还没有内容。请先从热点选题创建一篇内容。</div>
      </div>
    );
  }

  const saveTitle = (nextTitle: string) => {
    setTitle(nextTitle);
    saveContent({ ...content, title: nextTitle });
  };

  const startImageReview = async () => {
    let generated = applyMockImageGeneration({ ...content, title }, settings.defaultImageModel);

    try {
      const response = await fetch('http://localhost:3001/api/images/generate-batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contentId: content.id,
          coverPrompt: content.cover_prompt,
          model: settings.defaultImageModel,
          candidateCount: 3,
          referenceImage: settings.ipReferenceImage,
          segments: content.segments.map((segment) => ({
            index: segment.index,
            image_prompt: segment.image_prompt,
          })),
        }),
      });
      const payload = await response.json() as BatchImageGenerationPayload;

      if (!response.ok || !payload.ok || !payload.cover_image || !payload.segments) {
        throw new Error(payload.error || '批量配图请求失败');
      }

      generated = {
        ...content,
        title,
        status: payload.status || 'pending_review',
        cover_image: payload.cover_image,
        segments: content.segments.map((segment) => {
          const generatedSegment = payload.segments?.find((item) => item.index === segment.index);

          return {
            ...segment,
            image_group: generatedSegment?.image_group,
          };
        }),
      };
    } catch {
      generated = applyMockImageGeneration({ ...content, title }, settings.defaultImageModel);
    }

    saveContent(generated);
    navigate(`/review/${generated.id}`);
  };

  const saveRegeneratedScript = async () => {
    let updated = regenerateScript({ ...content, title }, {
      ipAlias: settings.ipAlias,
      stylePrompt: settings.stylePrompt,
    });

    try {
      const response = await fetch('http://localhost:3001/api/script/regenerate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: content.topic,
          ipAlias: settings.ipAlias,
          stylePrompt: settings.stylePrompt,
        }),
      });
      const payload = await response.json() as ScriptResponsePayload;

      if (!response.ok || !payload.ok || !payload.script) {
        throw new Error(payload.error || '脚本重新生成请求失败');
      }

      updated = {
        ...content,
        title: payload.script.title,
        tags: payload.script.tags,
        cover_prompt: payload.script.cover_prompt,
        segments: payload.script.segments,
      };
    } catch {
      updated = regenerateScript({ ...content, title }, {
        ipAlias: settings.ipAlias,
        stylePrompt: settings.stylePrompt,
      });
    }

    saveContent(updated);
    setTitle(updated.title);
  };

  const saveRewrittenSegment = async (segmentIndex: number) => {
    let updated = rewriteSegment(content, segmentIndex);

    try {
      const response = await fetch('http://localhost:3001/api/script/rewrite-segment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: content.topic,
          segmentIndex,
          ipAlias: settings.ipAlias,
          stylePrompt: settings.stylePrompt,
        }),
      });
      const payload = await response.json() as ScriptResponsePayload;

      if (!response.ok || !payload.ok || !payload.segment) {
        throw new Error(payload.error || '段落重写请求失败');
      }

      updated = {
        ...content,
        segments: content.segments.map((segment) => (
          segment.index === segmentIndex ? payload.segment as ScriptSegment : segment
        )),
      };
    } catch {
      updated = rewriteSegment(content, segmentIndex);
    }

    saveContent(updated);
  };

  const addTag = () => {
    const updated = addScriptTag(content, newTag);
    saveContent(updated);
    setNewTag('');
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-surface-bright relative">
      <Header 
        leftContent={<h1 className="text-h2 font-bold text-primary-container">CreatorWorkbench</h1>}
        rightContent={
          <>
            <button
              onClick={() => void saveRegeneratedScript()}
              className="flex items-center gap-xs px-md py-sm rounded border border-outline-variant hover:bg-surface-container transition-colors text-label-md font-bold text-primary-container"
            >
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
                onChange={e => saveTitle(e.target.value)}
              />
              <div className="absolute bottom-0 left-0 w-full h-[2px] bg-primary-container scale-x-0 group-focus-within:scale-x-100 transition-transform origin-left"></div>
            </div>
            
            <div className="flex flex-wrap items-center gap-md">
              {content.tags.map(tag => (
                <div key={tag} className="flex items-center gap-xs px-sm py-xs bg-surface-container-highest text-on-surface-variant rounded text-label-sm">
                  # {tag}
                  <button
                    onClick={() => saveContent(removeScriptTag(content, tag))}
                    className="hover:bg-on-surface-variant/10 rounded-full p-[2px] transition-colors"
                    aria-label={`删除标签 ${tag}`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              <div className="flex items-center gap-xs px-sm py-xs border border-dashed border-outline-variant rounded">
                <input
                  className="bg-transparent outline-none text-label-sm w-24 placeholder:text-outline"
                  placeholder="新标签"
                  value={newTag}
                  onChange={(event) => setNewTag(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      addTag();
                    }
                  }}
                />
              </div>
              <button
                onClick={addTag}
                className="flex items-center gap-xs px-sm py-xs border border-dashed border-outline-variant text-on-surface-variant rounded text-label-sm hover:border-primary-container hover:text-primary-container transition-colors"
              >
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
                defaultValue={content.cover_prompt}
                onBlur={(event) => saveContent({ ...content, cover_prompt: event.target.value })}
              />
            </div>
          </section>

          <div className="space-y-lg">
            {content.segments.map((p, idx) => (
              <article key={p.index} className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow group">
                <div className="flex justify-between items-center px-lg py-md bg-surface-container-low border-b border-outline-variant">
                  <div className="flex items-center gap-sm">
                    <span className="w-2 h-2 rounded-full bg-primary-container"></span>
                    <span className="text-label-sm font-bold text-primary-container uppercase tracking-wider">第 {String(idx + 1).padStart(2, '0')} 段</span>
                  </div>
                  <div className="flex items-center gap-md opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => void saveRewrittenSegment(p.index)}
                      className="text-primary-container hover:underline text-label-sm flex items-center gap-xs"
                    >
                      <RefreshCw className="w-4 h-4" />重写本段
                    </button>
                    <button
                      onClick={() => saveContent(deleteSegment(content, p.index))}
                      className="text-error hover:underline text-label-sm flex items-center gap-xs"
                    >
                      <Trash2 className="w-4 h-4" />删除
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-5 gap-0">
                  <div className="lg:col-span-3 p-lg border-b lg:border-b-0 lg:border-r border-outline-variant">
                    <label className="block text-label-sm font-bold text-on-surface-variant uppercase mb-md">正文文案</label>
                    <textarea 
                      key={`${content.id}-${p.index}-text-${p.text}`}
                      className="w-full h-40 bg-surface-container-low border border-outline-variant rounded-lg p-md focus:ring-1 focus:ring-primary-container focus:outline-none text-body-md font-body-md leading-relaxed resize-none transition-all outline-none" 
                      placeholder="输入本段的口播稿或字幕内容..."
                      defaultValue={p.text}
                      onBlur={(event) => {
                        const segments = content.segments.map((segment) => segment.index === p.index ? { ...segment, text: event.target.value } : segment);
                        saveContent({ ...content, segments });
                      }}
                    />
                  </div>
                  <div className="lg:col-span-2 p-lg">
                    <label className="block text-label-sm font-bold text-on-surface-variant uppercase mb-md">配图描述与预览</label>
                    <div className="space-y-md">
                      <textarea 
                        key={`${content.id}-${p.index}-prompt-${p.image_prompt}`}
                        className="w-full h-24 bg-surface-container-low border border-outline-variant rounded-lg p-md focus:ring-1 focus:ring-primary-container focus:outline-none text-body-md font-body-md text-on-surface-variant italic resize-none outline-none" 
                        placeholder="描述视觉画面..."
                        defaultValue={p.image_prompt}
                        onBlur={(event) => {
                          const segments = content.segments.map((segment) => segment.index === p.index ? { ...segment, image_prompt: event.target.value } : segment);
                          saveContent({ ...content, segments });
                        }}
                      />
                      <div className="aspect-video bg-surface-container-low rounded-lg border border-outline-variant overflow-hidden relative group/img">
                        <img className="w-full h-full object-cover transition-transform duration-300 group-hover/img:scale-105" src={p.image_group?.candidates[0]?.src || 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=800&q=80'} />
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

          <button
            onClick={() => saveContent(addSegmentAfterLast(content))}
            className="w-full mt-lg py-xl border-2 border-dashed border-outline-variant rounded-xl flex items-center justify-center gap-sm text-on-surface-variant hover:border-primary-container hover:text-primary-container hover:bg-surface-container transition-all group"
          >
            <PlusCircle className="w-7 h-7 group-hover:scale-110 transition-transform" />
            <span className="text-label-md font-bold">添加新段落</span>
          </button>
        </div>
      </main>

      <footer className="absolute bottom-0 right-0 left-0 bg-surface-container-lowest border-t border-outline-variant p-md flex justify-between items-center z-40">
        <div className="flex items-center gap-md px-lg">
          <span className="text-body-md text-on-surface-variant">共 {content.segments.length} 个段落 · 图文脚本</span>
          <div className="w-px h-4 bg-outline-variant"></div>
          <span className="text-caption text-outline italic">最后保存于: 2023-11-24 10:20:15</span>
        </div>
        <div className="flex items-center gap-md px-lg">
          <button className="px-xl py-sm border border-primary-container text-primary-container rounded-lg font-bold text-label-md hover:bg-surface-container-low transition-all">
            存为草稿
          </button>
          <button
            onClick={() => void startImageReview()}
            className="px-xl py-sm bg-primary-container text-white rounded-lg font-bold text-label-md hover:shadow-lg transition-all active:scale-[0.98] flex items-center gap-sm"
          >
            确认脚本，开始配图
            <ArrowRight className="w-[18px] h-[18px]" />
          </button>
        </div>
      </footer>
    </div>
  );
}
