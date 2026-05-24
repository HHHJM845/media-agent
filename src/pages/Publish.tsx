import { Fragment, useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Check, Eye, ImagePlus, LogIn, PackageCheck, RefreshCw, Rocket, Send, X } from 'lucide-react';
import { Header } from '../components/Header';
import { useAppState } from '../domain/AppStateContext';
import { ContentItem, PublishPlatform, PublishRecord } from '../domain/content';
import {
  collectPublishAssets,
  completePublishPreparation,
  confirmPlatformPublished,
  ensurePublishRecords,
  failPublishPreparation,
  setPublishPlatformSelected,
  startPublishPreparation,
} from '../domain/publishing';
import { cn } from '../lib/utils';

const PLATFORM_META: Record<PublishPlatform, { label: string; short: string; className: string }> = {
  douyin: { label: '抖音', short: '抖', className: 'bg-red-100 text-red-600' },
  xiaohongshu: { label: '小红书', short: '书', className: 'bg-pink-100 text-pink-600' },
  bilibili: { label: 'Bilibili', short: 'B', className: 'bg-blue-500 text-white' },
  kuaishou: { label: '快手', short: '快', className: 'bg-amber-100 text-amber-700' },
};

type SauAccountStatus = 'logged_in' | 'not_logged_in';

interface SauStatus {
  available: boolean;
  accounts: Partial<Record<PublishPlatform, SauAccountStatus>>;
}

export function Publish() {
  const { contentId } = useParams();
  const { getContent, saveContent, settings } = useAppState();
  const rawContent = getContent(contentId);
  const content = useMemo(() => rawContent ? ensurePublishRecords(rawContent) : undefined, [rawContent]);
  const [sauStatus, setSauStatus] = useState<SauStatus | null>(null);
  const [checkingSau, setCheckingSau] = useState(false);
  const [exportingPackage, setExportingPackage] = useState(false);
  const [exportResult, setExportResult] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    void loadSauStatus();
  }, [contentId]);

  const loadSauStatus = async () => {
    setCheckingSau(true);

    try {
      const response = await fetch('http://localhost:3001/api/social-auto-upload/status?platforms=douyin,xiaohongshu,kuaishou,bilibili&accountName=creator-main');
      const payload = await response.json();

      if (!response.ok || !payload.ok) {
        throw new Error(payload.error || 'social-auto-upload 状态检查失败');
      }

      setSauStatus({
        available: payload.available,
        accounts: payload.accounts || {},
      });
    } catch {
      setSauStatus({ available: false, accounts: {} });
    } finally {
      setCheckingSau(false);
    }
  };

  if (!content) {
    return (
      <div className="flex-1 flex flex-col min-h-0 bg-surface-bright">
        <Header leftContent={<h1 className="text-h2 font-bold text-primary-container">发布</h1>} />
        <div className="p-xl text-on-surface-variant">还没有待发布内容。请先完成配图审核。</div>
      </div>
    );
  }

  const publishAssets = collectPublishAssets(content);
  const images = publishAssets.images;
  const previewImages = collectPreviewImages(content);
  const note = publishAssets.note;
  const selectedRecords = (content.publish_records || []).filter((record) => record.selected);
  const preparedCount = selectedRecords.filter((record) => record.status === 'prepared').length;
  const publishedCount = selectedRecords.filter((record) => record.status === 'published').length;

  const savePublishContent = (nextContent = content) => {
    saveContent(nextContent);
  };

  const preparePlatform = async (record: PublishRecord) => {
    const preparing = startPublishPreparation(content, record.platform);
    saveContent(preparing);

    try {
      if (!publishAssets.ready) {
        throw new Error('发布素材未全部审核通过');
      }

      const response = await fetch('http://localhost:3001/api/social-auto-upload/upload-note', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          platform: record.platform,
          accountName: settings.socialAccounts[record.platform] || 'creator-main',
          images,
          title: content.title,
          note,
          dryRun: true,
        }),
      });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || '发布后端请求失败');
      }

      const command = `${payload.command.bin} ${payload.command.args.join(' ')}`;
      const prepared = completePublishPreparation(preparing, record.platform, command);
      saveContent(prepared);
    } catch (error) {
      saveContent(failPublishPreparation(preparing, record.platform, error instanceof Error ? error.message : String(error)));
    }
  };

  const confirmPublished = (record: PublishRecord) => {
    if (record.status !== 'prepared') {
      return;
    }

    saveContent(confirmPlatformPublished(content, record.platform));
  };

  const loginPlatform = async (record: PublishRecord) => {
    await fetch('http://localhost:3001/api/social-auto-upload/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        platform: record.platform,
        accountName: settings.socialAccounts[record.platform] || 'creator-main',
      }),
    }).catch(() => undefined);
    void loadSauStatus();
  };

  const exportPublishPackage = async () => {
    setExportingPackage(true);
    setExportResult(null);

    try {
      if (!publishAssets.ready) {
        throw new Error('发布素材未全部审核通过');
      }

      const response = await fetch('http://localhost:3001/api/publish-package/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contentId: content.id,
          title: content.title,
          note,
          tags: content.tags,
          images,
        }),
      });
      const payload = await response.json();

      if (!response.ok || !payload.ok) {
        throw new Error(payload.error || '导出发布包失败');
      }

      setExportResult({ type: 'success', message: `已导出到 ${payload.dir}` });
    } catch (error) {
      setExportResult({ type: 'error', message: error instanceof Error ? error.message : String(error) });
    } finally {
      setExportingPackage(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-surface-bright relative">
      <Header leftContent={<h1 className="text-h2 font-bold text-primary-container">CreatorWorkbench</h1>} />

      <main className="p-xl mb-16 max-w-[1440px] w-full mx-auto overflow-y-auto custom-scrollbar flex-1">
        <div className="grid grid-cols-12 gap-xl">
          <div className="col-span-12 lg:col-span-7 flex flex-col gap-lg">
            <div className="flex items-center justify-between">
              <h2 className="text-h1 font-bold text-primary-container flex items-center gap-sm">
                <Eye className="w-6 h-6" />
                内容预览
              </h2>
              <span className="text-caption font-bold text-on-surface-variant bg-surface-container-low px-sm py-xs rounded">
                {content.status === 'published' ? '已发布' : '待发布'}
              </span>
            </div>

            <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm overflow-hidden p-lg space-y-md">
              <div>
                <label className="block text-label-sm font-bold text-on-surface-variant uppercase mb-xs">最终标题</label>
                <input
                  className="w-full bg-surface-container-low border border-outline-variant rounded px-md py-sm focus:ring-1 focus:ring-primary-container outline-none text-h2 font-bold transition-all"
                  type="text"
                  defaultValue={content.title}
                  onBlur={(event) => savePublishContent({ ...content, title: event.target.value })}
                />
              </div>
              <div>
                <label className="block text-label-sm font-bold text-on-surface-variant uppercase mb-xs">话题标签</label>
                <div className="flex flex-wrap gap-sm">
                  {content.tags.map(tag => (
                    <span key={tag} className="bg-secondary-container/20 text-secondary px-sm py-xs rounded text-label-md font-bold flex items-center gap-xs">
                      #{tag} <X className="w-3.5 h-3.5" />
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm p-lg space-y-md">
              <div className="relative group">
                <div className="aspect-video w-full rounded-lg overflow-hidden border border-outline-variant bg-surface-container-low">
                  {previewImages[0] && <img src={previewImages[0]} className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500" />}
                </div>
                <div className="absolute top-sm left-sm bg-primary-container/90 text-white px-sm py-0.5 rounded text-caption font-bold backdrop-blur">封面图</div>
              </div>
              <div className="grid grid-cols-2 gap-md">
                {previewImages.slice(1, 3).map((image, index) => (
                  <div key={`${image}-${index}`} className="aspect-square rounded-lg overflow-hidden border border-outline-variant relative group">
                    <img src={image} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  </div>
                ))}
                <div className="col-span-2 border-2 border-dashed border-outline-variant rounded-lg p-xl flex flex-col items-center justify-center text-on-surface-variant group">
                  <ImagePlus className="w-10 h-10 mb-sm text-outline" />
                  <p className="text-label-md font-bold">共 {images.length} 张素材</p>
                  <p className="text-caption text-outline">发布前素材只取审核通过的封面和段落配图</p>
                </div>
              </div>
            </div>
          </div>

          <div className="col-span-12 lg:col-span-5 flex flex-col gap-lg">
            <h2 className="text-h1 font-bold text-primary-container flex items-center gap-sm">
              <Send className="w-6 h-6" />
              发布设置
            </h2>
            <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm p-lg space-y-lg">
              <div className="bg-surface-container-low border border-outline-variant rounded-lg p-md flex items-center justify-between gap-md">
                <div>
                  <div className="text-label-md font-bold text-primary-container">social-auto-upload</div>
                  <div className="text-caption text-on-surface-variant">
                    {sauStatus?.available ? '已检测到 sau CLI' : '未检测到 sau CLI，请先安装 GitHub 项目'}
                  </div>
                </div>
                <button
                  onClick={() => void loadSauStatus()}
                  className="px-sm py-xs rounded border border-outline-variant text-label-sm font-bold text-primary-container hover:bg-surface-container transition-colors flex items-center gap-xs"
                >
                  <RefreshCw className={cn("w-4 h-4", checkingSau && "animate-spin")} />
                  检测
                </button>
              </div>

              <div>
                <h3 className="text-label-sm font-bold text-on-surface-variant uppercase mb-md">分发平台</h3>
                <div className="space-y-sm">
                  {(content.publish_records || []).map((record) => (
                    <Fragment key={record.platform}>
                      <PlatformRow
                        record={record}
                        accountName={settings.socialAccounts[record.platform] || 'creator-main'}
                        accountStatus={sauStatus?.accounts[record.platform]}
                        onSelectedChange={(selected) => savePublishContent(setPublishPlatformSelected(content, record.platform, selected))}
                        onPrepare={() => void preparePlatform(record)}
                        onConfirmPublished={() => confirmPublished(record)}
                        onLogin={() => void loginPlatform(record)}
                      />
                    </Fragment>
                  ))}
                </div>
              </div>

              <div className="space-y-md pt-lg border-t border-outline-variant">
                <div className="bg-surface-container-low rounded-lg p-md space-y-sm">
                  <div className="flex justify-between text-body-md">
                    <span className="text-on-surface-variant">选中平台数</span>
                    <span className="font-bold text-primary-container">{selectedRecords.length} 个</span>
                  </div>
                  <div className="flex justify-between text-body-md">
                    <span className="text-on-surface-variant">已准备</span>
                    <span className="font-bold text-primary-container">{preparedCount} 个</span>
                  </div>
                  <div className="flex justify-between text-body-md">
                    <span className="text-on-surface-variant">已确认发布</span>
                    <span className="font-bold text-primary-container">{publishedCount} / {selectedRecords.length}</span>
                  </div>
                </div>

                <button
                  onClick={() => void exportPublishPackage()}
                  disabled={!publishAssets.ready || exportingPackage}
                  className={cn(
                    "w-full text-label-lg font-bold py-sm rounded-lg transition-all flex items-center justify-center gap-sm border",
                    !publishAssets.ready || exportingPackage
                      ? "bg-surface-container-high text-on-surface-variant border-outline-variant cursor-not-allowed"
                      : "bg-surface-container-lowest text-primary-container border-primary-container/30 hover:bg-primary-container/10"
                  )}
                >
                  <PackageCheck className="w-5 h-5" />
                  {exportingPackage ? '导出中' : '导出发布包'}
                </button>
                {exportResult && (
                  <p className={cn(
                    "text-caption font-bold px-md text-center break-all",
                    exportResult.type === 'success' ? "text-secondary" : "text-error"
                  )}>
                    {exportResult.message}
                  </p>
                )}

                <button
                  onClick={() => {
                    selectedRecords
                      .filter((record) => record.status !== 'preparing')
                      .forEach((record) => void preparePlatform(record));
                  }}
                  disabled={selectedRecords.length === 0 || !publishAssets.ready}
                  className={cn(
                    "w-full text-white text-h2 font-bold py-md rounded-lg shadow-lg transition-all flex items-center justify-center gap-md active:scale-[0.98]",
                    selectedRecords.length === 0 || !publishAssets.ready ? "bg-outline-variant cursor-not-allowed" : "bg-primary-container hover:opacity-90"
                  )}
                >
                  <Rocket className="w-6 h-6" />
                  准备选中平台
                </button>
                <p className="text-center text-caption font-bold text-on-surface-variant px-md">
                  当前仍为 dry-run，只生成 social-auto-upload 命令，不会真正点击平台发布。
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function collectPreviewImages(content: ContentItem): string[] {
  const cover = content.cover_image?.status === 'approved'
    ? findSelectedImageSrc(content.cover_image)
    : undefined;
  const segmentImages = content.segments.map((segment) => (
    segment.image_group?.status === 'approved'
      ? findSelectedImageSrc(segment.image_group)
      : undefined
  ));

  return [cover, ...segmentImages].filter(Boolean) as string[];
}

function findSelectedImageSrc(group: NonNullable<ContentItem['cover_image']>): string | undefined {
  const selected = group.candidates.find((candidate) => candidate.id === group.selected_candidate_id);
  const approved = group.candidates.find((candidate) => candidate.status === 'approved');

  return selected?.src || approved?.src;
}

function PlatformRow({
  record,
  accountName,
  accountStatus,
  onSelectedChange,
  onPrepare,
  onConfirmPublished,
  onLogin,
}: {
  record: PublishRecord;
  accountName: string;
  accountStatus?: SauAccountStatus;
  onSelectedChange: (selected: boolean) => void;
  onPrepare: () => void;
  onConfirmPublished: () => void;
  onLogin: () => void;
}) {
  const meta = PLATFORM_META[record.platform];

  return (
    <div className="p-md border border-outline-variant rounded-lg hover:bg-surface-container-low transition-all">
      <div className="flex items-center justify-between gap-md">
        <label className="flex items-center gap-md cursor-pointer">
          <input
            type="checkbox"
            checked={record.selected}
            onChange={(event) => onSelectedChange(event.target.checked)}
            className="w-5 h-5 rounded border-outline-variant accent-primary-container cursor-pointer"
          />
          <div className="flex items-center gap-sm">
            <div className={cn("w-8 h-8 rounded flex items-center justify-center font-bold text-[10px]", meta.className)}>{meta.short}</div>
            <div>
              <span className="text-label-md font-bold block">{meta.label}</span>
              <span className="text-caption text-on-surface-variant">
                {accountName} · {accountStatus === 'logged_in' ? '已登录' : accountStatus === 'not_logged_in' ? '未登录' : '未检测'}
              </span>
            </div>
          </div>
        </label>
        <div className="flex items-center gap-xs">
          {accountStatus === 'not_logged_in' && record.platform !== 'bilibili' && (
            <button
              onClick={onLogin}
              className="px-sm py-1.5 rounded text-label-sm font-bold transition-colors flex items-center gap-xs border border-outline-variant text-primary-container hover:bg-surface-container"
            >
              <LogIn className="w-4 h-4" />
              登录
            </button>
          )}
          <button
            onClick={record.status === 'prepared' ? onConfirmPublished : onPrepare}
            disabled={!record.selected || record.status === 'preparing' || record.status === 'published'}
            className={cn(
              "px-md py-1.5 rounded text-label-sm font-bold transition-colors flex items-center gap-xs",
              record.selected && record.status !== 'published'
                ? "bg-primary-container text-white hover:opacity-90"
                : "bg-surface-container-high text-on-surface-variant cursor-not-allowed"
            )}
          >
            {record.status === 'preparing' && <Check className="w-4 h-4 animate-pulse" />}
            {record.status === 'preparing' && '准备中'}
            {record.status === 'prepared' && '确认已发布'}
            {record.status === 'published' && '已发布'}
            {(record.status === 'pending' || record.status === 'failed') && '准备'}
          </button>
        </div>
      </div>

      <div className="mt-sm flex items-center justify-between gap-sm">
        <span className={cn(
          "px-sm py-xs rounded-full text-caption font-bold",
          record.status === 'pending' && "bg-surface-container-high text-on-surface-variant",
          record.status === 'preparing' && "bg-primary-fixed text-primary-container",
          record.status === 'prepared' && "bg-emerald-100 text-emerald-800",
          record.status === 'published' && "bg-secondary text-white",
          record.status === 'failed' && "bg-red-100 text-red-700"
        )}>
          {record.status === 'pending' && '待准备'}
          {record.status === 'preparing' && '准备中'}
          {record.status === 'prepared' && '已准备，待人工确认'}
          {record.status === 'published' && '已发布'}
          {record.status === 'failed' && '失败'}
        </span>
        {record.command && <span className="text-caption text-on-surface-variant truncate max-w-[260px]">{record.command}</span>}
        {record.error && <span className="text-caption text-error truncate max-w-[260px]">{record.error}</span>}
      </div>
    </div>
  );
}
