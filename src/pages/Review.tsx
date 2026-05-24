import { ChangeEvent, Fragment, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, ImageOff, RefreshCw, Send, Sparkles, Upload } from 'lucide-react';
import { Header } from '../components/Header';
import { useAppState } from '../domain/AppStateContext';
import { canEnterPublish, ContentItem, ImageGroup, ImageModel } from '../domain/content';
import {
  approveImageGroup,
  regenerateImageGroup,
  rejectImageGroup,
  ReviewTarget,
  selectImageCandidate,
  uploadReplacementImage,
} from '../domain/imageReview';
import { cn } from '../lib/utils';

const IMAGE_MODELS: Array<{ label: string; value: ImageModel }> = [
  { label: 'GPT Image 2', value: 'gpt-image-2' },
  { label: 'Nano Banana 2', value: 'nano-banana-2' },
  { label: 'Seedream', value: 'seedream' },
];

interface ImageGenerationPayload {
  ok: boolean;
  group?: ImageGroup;
  error?: string;
}

export function Review() {
  const { contentId } = useParams();
  const navigate = useNavigate();
  const { getContent, saveContent, settings } = useAppState();
  const content = getContent(contentId);
  const [modelByGroup, setModelByGroup] = useState<Record<string, ImageModel>>({});

  if (!content) {
    return (
      <div className="flex-1 flex flex-col min-h-0 bg-surface-bright">
        <Header leftContent={<h1 className="text-h2 font-bold text-primary-container">配图审核</h1>} />
        <div className="p-xl text-on-surface-variant">还没有可审核内容。请先完成脚本并开始配图。</div>
      </div>
    );
  }

  const totalImages = 1 + content.segments.length;
  const approvedImages = Number(content.cover_image?.status === 'approved')
    + content.segments.filter((segment) => segment.image_group?.status === 'approved').length;
  const rejectedImages = Number(content.cover_image?.status === 'rejected')
    + content.segments.filter((segment) => segment.image_group?.status === 'rejected').length;
  const pendingImages = totalImages - approvedImages - rejectedImages;
  const canPublish = canEnterPublish(content);

  const saveAndStay = (nextContent: ContentItem) => {
    saveContent(nextContent);
  };

  const regenerateViaApi = async (
    target: ReviewTarget,
    segmentIndex: number,
    prompt: string,
    model: ImageModel,
  ) => {
    let nextContent = regenerateImageGroup(content, target, segmentIndex, { prompt, model });

    try {
      const response = await fetch('http://localhost:3001/api/images/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contentId: content.id,
          prompt,
          model,
          target,
          segmentIndex,
          candidateCount: 3,
          referenceImage: settings.ipReferenceImage,
        }),
      });
      const payload = await response.json() as ImageGenerationPayload;

      if (!response.ok || !payload.ok || !payload.group) {
        throw new Error(payload.error || '配图生成请求失败');
      }

      nextContent = replaceImageGroup(content, target, segmentIndex, payload.group);
    } catch {
      nextContent = regenerateImageGroup(content, target, segmentIndex, { prompt, model });
    }

    saveAndStay(nextContent);
  };

  const goPublish = () => {
    if (!canPublish) {
      return;
    }

    const nextContent = { ...content, status: 'pending_publish' as const };
    saveContent(nextContent);
    navigate(`/publish/${nextContent.id}`);
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-surface-bright relative">
      <Header
        leftContent={
          <>
            <h1 className="text-h2 font-bold text-primary-container">配图审核</h1>
            <div className="h-4 w-px bg-outline-variant mx-sm"></div>
            <div className="flex flex-col">
              <span className="text-body-md font-bold">{content.title || content.topic}</span>
              <div className="flex items-center gap-sm">
                <div className="w-32 h-1.5 bg-surface-container-low rounded-full overflow-hidden">
                  <div className="h-full bg-secondary" style={{ width: `${(approvedImages / totalImages) * 100}%` }} />
                </div>
                <span className="text-caption text-secondary font-bold">已通过 {approvedImages}/{totalImages}</span>
              </div>
            </div>
          </>
        }
      />

      <main className="p-xl pb-40 max-w-[1200px] w-full mx-auto overflow-y-auto custom-scrollbar flex-1">
        {content.cover_image && (
          <ImageReviewPanel
            title="封面图"
            indexLabel="封面"
            target="cover"
            segmentIndex={0}
            text={content.title || content.topic}
            group={content.cover_image}
            model={modelByGroup.cover || content.cover_image.model || settings.defaultImageModel}
            onModelChange={(model) => setModelByGroup({ ...modelByGroup, cover: model })}
            onSelect={(candidateId) => saveAndStay(selectImageCandidate(content, 'cover', 0, candidateId))}
            onApprove={() => saveAndStay(approveImageGroup(content, 'cover', 0))}
            onReject={() => saveAndStay(rejectImageGroup(content, 'cover', 0))}
            onRegenerate={(prompt, model) => void regenerateViaApi('cover', 0, prompt, model)}
            onUpload={(src) => saveAndStay(uploadReplacementImage(content, 'cover', 0, src))}
          />
        )}

        <div className="flex items-center justify-between mb-md pt-lg">
          <h3 className="text-h2 font-bold text-primary-container">段落配图审核</h3>
          <span className="text-label-sm text-on-surface-variant font-medium">共 {content.segments.length} 个段落</span>
        </div>

        <section className="space-y-lg">
          {content.segments.map((segment) => (
            <Fragment key={segment.index}>
              {segment.image_group && (
                <ImageReviewPanel
                  title={`第 ${String(segment.index).padStart(2, '0')} 段`}
                  indexLabel={String(segment.index).padStart(2, '0')}
                  target="segment"
                  segmentIndex={segment.index}
                  text={segment.text}
                  group={segment.image_group}
                  model={modelByGroup[`segment-${segment.index}`] || segment.image_group.model || settings.defaultImageModel}
                  onModelChange={(model) => setModelByGroup({ ...modelByGroup, [`segment-${segment.index}`]: model })}
                  onSelect={(candidateId) => saveAndStay(selectImageCandidate(content, 'segment', segment.index, candidateId))}
                  onApprove={() => saveAndStay(approveImageGroup(content, 'segment', segment.index))}
                  onReject={() => saveAndStay(rejectImageGroup(content, 'segment', segment.index))}
                  onRegenerate={(prompt, model) => void regenerateViaApi('segment', segment.index, prompt, model)}
                  onUpload={(src) => saveAndStay(uploadReplacementImage(content, 'segment', segment.index, src))}
                />
              )}
            </Fragment>
          ))}
        </section>
      </main>

      <div className="absolute bottom-0 right-0 left-0 bg-white/80 backdrop-blur-md border-t border-outline-variant p-md flex justify-center items-center z-50 h-24">
        <div className="max-w-[1200px] w-full px-lg flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-label-sm text-on-surface-variant font-bold mb-1">审核状态统计</span>
            <div className="flex gap-md">
              <StatusDot color="bg-secondary" label={`已通过: ${approvedImages}`} />
              <StatusDot color="bg-tertiary-container" label={`待审核: ${pendingImages}`} />
              <StatusDot color="bg-error" label={`未通过: ${rejectedImages}`} danger />
            </div>
          </div>
          <button
            onClick={goPublish}
            disabled={!canPublish}
            className={cn(
              "px-xl py-3 text-white text-h2 font-bold rounded-full flex items-center gap-md shadow-xl transition-all",
              canPublish
                ? "bg-primary-container hover:shadow-2xl hover:scale-[1.02] active:scale-95"
                : "bg-outline-variant cursor-not-allowed shadow-none"
            )}
          >
            <span>{canPublish ? '全部审核完成，去发布' : '全部通过后可发布'}</span>
            <Send className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
}

function replaceImageGroup(
  content: ContentItem,
  target: ReviewTarget,
  segmentIndex: number,
  group: ImageGroup,
): ContentItem {
  if (target === 'cover') {
    return {
      ...content,
      cover_image: group,
    };
  }

  return {
    ...content,
    segments: content.segments.map((segment) => (
      segment.index === segmentIndex ? { ...segment, image_group: group } : segment
    )),
  };
}

interface ImageReviewPanelProps {
  title: string;
  indexLabel: string;
  target: ReviewTarget;
  segmentIndex: number;
  text: string;
  group: ImageGroup;
  model: ImageModel;
  onModelChange: (model: ImageModel) => void;
  onSelect: (candidateId: string) => void;
  onApprove: () => void;
  onReject: () => void;
  onRegenerate: (prompt: string, model: ImageModel) => void | Promise<void>;
  onUpload: (src: string) => void;
}

function ImageReviewPanel({
  title,
  indexLabel,
  target,
  segmentIndex,
  text,
  group,
  model,
  onModelChange,
  onSelect,
  onApprove,
  onReject,
  onRegenerate,
  onUpload,
}: ImageReviewPanelProps) {
  const [prompt, setPrompt] = useState(group.prompt);

  const upload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    onUpload(URL.createObjectURL(file));
  };

  return (
    <section className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden shadow-sm mb-lg">
      <div className="p-lg border-b border-outline-variant bg-surface-container-low flex items-center gap-sm">
        {target === 'cover' ? (
          <Sparkles className="w-5 h-5 text-primary-container" />
        ) : (
          <span className="w-6 h-6 rounded bg-primary-container text-white text-label-sm flex items-center justify-center font-bold">{indexLabel}</span>
        )}
        <h3 className="text-h2 font-bold text-primary-container">{title}</h3>
        <span className={cn(
          "ml-auto px-sm py-xs rounded text-caption font-bold",
          group.status === 'approved' && "bg-emerald-100 text-emerald-800",
          group.status === 'rejected' && "bg-red-100 text-red-700",
          group.status === 'pending' && "bg-tertiary-fixed text-on-tertiary-fixed"
        )}>
          {group.status === 'approved' ? '已通过' : group.status === 'rejected' ? '未通过' : '待审核'}
        </span>
      </div>

      <div className="flex flex-col md:flex-row">
        <div className="flex-1 p-lg border-r border-outline-variant space-y-md">
          <div>
            <label className="block text-label-sm text-on-surface-variant font-bold uppercase mb-xs">正文文案</label>
            <textarea
              className="w-full bg-surface-container-low border border-outline-variant rounded p-sm text-body-md focus:ring-1 focus:ring-primary-container outline-none custom-scrollbar h-24 resize-none"
              value={text}
              readOnly
            />
          </div>
          <div>
            <label className="block text-label-sm text-on-surface-variant font-bold uppercase mb-xs">配图画面描述</label>
            <textarea
              className="w-full bg-surface-container-low border border-outline-variant rounded p-sm text-body-md focus:ring-1 focus:ring-primary-container outline-none custom-scrollbar h-24 resize-none"
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
            />
          </div>
        </div>

        <div className="w-full md:w-[480px] p-lg flex flex-col justify-between">
          <div>
            <label className="block text-label-sm text-on-surface-variant font-bold uppercase mb-md">候选图片</label>
            <div className="grid grid-cols-3 gap-sm mb-lg">
              {group.candidates.map((candidate) => {
                const selected = group.selected_candidate_id === candidate.id;

                return (
                  <button
                    key={candidate.id}
                    onClick={() => onSelect(candidate.id)}
                    className={cn(
                      "relative group cursor-pointer aspect-square rounded-lg overflow-hidden transition-all",
                      selected ? "border-2 border-secondary" : "border border-outline-variant hover:border-primary-container"
                    )}
                    aria-label="选择候选图片"
                  >
                    <img src={candidate.src} className="w-full h-full object-cover" />
                    {selected && (
                      <>
                        <div className="absolute inset-0 bg-secondary/20 flex items-center justify-center">
                          <CheckCircle2 className="w-6 h-6 text-white" />
                        </div>
                        <div className="absolute bottom-0 left-0 right-0 bg-secondary text-white text-[10px] text-center py-0.5 font-bold">
                          已选择
                        </div>
                      </>
                    )}
                  </button>
                );
              })}
              {group.candidates.length === 0 && (
                <div className="aspect-square rounded-lg border border-outline-variant overflow-hidden bg-surface-container flex flex-col items-center justify-center gap-2">
                  <ImageOff className="w-6 h-6 text-outline" />
                  <span className="text-[10px] text-on-surface-variant">暂无候选</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-md mt-auto">
            <div className="flex gap-sm">
              <button
                onClick={() => onRegenerate(prompt, model)}
                className="flex items-center gap-xs px-md py-sm bg-primary-container text-white rounded font-bold text-label-md hover:opacity-90 transition-all active:scale-95"
              >
                <RefreshCw className="w-[18px] h-[18px]" />
                <span>重新生成</span>
              </button>
              <select
                value={model}
                onChange={(event) => onModelChange(event.target.value as ImageModel)}
                className="bg-surface-container-low border border-outline-variant rounded px-sm text-label-md focus:ring-1 focus:ring-primary-container outline-none"
              >
                {IMAGE_MODELS.map((item) => (
                  <option key={item.value} value={item.value}>{item.label}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-md">
              <label className="p-sm text-on-surface-variant hover:text-primary-container transition-colors cursor-pointer" aria-label="上传替换图片">
                <Upload className="w-5 h-5" />
                <input className="hidden" type="file" accept="image/*" onChange={upload} />
              </label>
              <div className="flex items-center gap-xs bg-surface-container rounded-full p-1 border border-outline-variant">
                <button
                  onClick={onApprove}
                  className={cn(
                    "px-4 py-1.5 rounded-full text-label-sm transition-all font-bold",
                    group.status === 'approved'
                      ? "bg-secondary text-white shadow-sm"
                      : "text-on-surface-variant hover:bg-surface-container-high"
                  )}
                >
                  通过
                </button>
                <button
                  onClick={onReject}
                  className={cn(
                    "px-4 py-1.5 rounded-full text-label-sm transition-all font-bold",
                    group.status === 'rejected'
                      ? "bg-error text-white shadow-sm"
                      : "text-on-surface-variant hover:bg-surface-container-high"
                  )}
                >
                  不通过
                </button>
              </div>
            </div>
          </div>
          <p className="text-caption text-on-surface-variant mt-sm">目标：{target === 'cover' ? '封面' : `第 ${segmentIndex} 段`}</p>
        </div>
      </div>
    </section>
  );
}

function StatusDot({ color, label, danger = false }: { color: string; label: string; danger?: boolean }) {
  return (
    <div className="flex items-center gap-xs">
      <div className={cn("w-2 h-2 rounded-full", color)}></div>
      <span className={cn("text-caption font-bold", danger && "text-error")}>{label}</span>
    </div>
  );
}
