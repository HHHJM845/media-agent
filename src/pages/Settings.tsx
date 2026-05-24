import { ChangeEvent, useMemo, useState } from 'react';
import { Header } from '../components/Header';
import { useAppState } from '../domain/AppStateContext';
import { ImagePlus, KeyRound, Palette, RadioTower, Rss, Save, UserRound, Wand2 } from 'lucide-react';

export function Settings() {
  const { settings, saveSettings } = useAppState();
  const [ipAlias, setIpAlias] = useState(settings.ipAlias);
  const [ipReferenceImage, setIpReferenceImage] = useState(settings.ipReferenceImage);
  const [stylePrompt, setStylePrompt] = useState(settings.stylePrompt);
  const [defaultImageModel, setDefaultImageModel] = useState(settings.defaultImageModel);
  const [apiKeys, setApiKeys] = useState(settings.apiKeys);
  const [hotSource, setHotSource] = useState(settings.hotSource);
  const [socialAccounts, setSocialAccounts] = useState(settings.socialAccounts);
  const [savedAt, setSavedAt] = useState('');

  const keyFields = useMemo(() => [
    { label: 'GPT Image 2', key: 'gptImage2' },
    { label: 'Nano Banana 2', key: 'nanoBanana2' },
    { label: 'Seedream', key: 'seedream' },
  ], []);

  const handleImageUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setIpReferenceImage(String(reader.result || ''));
    };
    reader.readAsDataURL(file);
  };

  const save = () => {
    saveSettings({
      ipAlias,
      ipReferenceImage,
      stylePrompt,
      defaultImageModel,
      apiKeys,
      hotSource,
      socialAccounts,
    });
    setSavedAt(new Date().toLocaleTimeString());
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-surface-bright">
      <Header
        leftContent={<h1 className="text-h2 font-bold text-primary-container">设置</h1>}
        rightContent={
          <>
            {savedAt && <span className="text-caption text-on-surface-variant">已保存 {savedAt}</span>}
            <button
              onClick={save}
              className="flex items-center gap-xs px-lg py-2 bg-primary-container text-white rounded font-bold text-label-md hover:opacity-90 transition-opacity"
            >
              <Save className="w-5 h-5" />
              保存设置
            </button>
            <div className="w-px h-6 bg-outline-variant mx-2"></div>
          </>
        }
      />

      <main className="p-xl max-w-[1180px] w-full mx-auto overflow-y-auto custom-scrollbar flex-1">
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-lg">
          <section className="space-y-lg">
            <div className="bg-surface-container-lowest border border-outline-variant rounded p-lg">
              <div className="flex items-start gap-md mb-lg">
                <div className="w-10 h-10 rounded bg-primary-fixed flex items-center justify-center text-primary-container">
                  <UserRound className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-h2 font-bold text-primary-container">IP 形象配置</h2>
                  <p className="text-body-md text-on-surface-variant">这些内容会注入到每条配图描述里，用于保持角色和画风一致。</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-lg">
                <label className="aspect-[4/3] rounded border border-dashed border-outline-variant bg-surface-container-low flex flex-col items-center justify-center gap-sm cursor-pointer hover:border-primary-container transition-colors overflow-hidden">
                  {ipReferenceImage ? (
                    <img src={ipReferenceImage} className="w-full h-full object-cover" />
                  ) : (
                    <>
                      <ImagePlus className="w-8 h-8 text-outline" />
                      <span className="text-label-md font-bold text-on-surface-variant">上传三视图参考图</span>
                    </>
                  )}
                  <input className="hidden" type="file" accept="image/*" onChange={handleImageUpload} />
                </label>

                <div className="space-y-md">
                  <div>
                    <label className="block text-label-sm font-bold text-on-surface-variant uppercase mb-xs">IP 形象指代</label>
                    <input
                      className="w-full bg-surface-container-low border border-outline-variant rounded px-md py-sm text-body-md focus:ring-1 focus:ring-primary-container outline-none"
                      value={ipAlias}
                      onChange={(event) => setIpAlias(event.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-label-sm font-bold text-on-surface-variant uppercase mb-xs">默认画风提示词</label>
                    <textarea
                      className="w-full h-28 bg-surface-container-low border border-outline-variant rounded px-md py-sm text-body-md focus:ring-1 focus:ring-primary-container outline-none resize-none"
                      value={stylePrompt}
                      onChange={(event) => setStylePrompt(event.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-surface-container-lowest border border-outline-variant rounded p-lg">
              <div className="flex items-start gap-md mb-lg">
                <div className="w-10 h-10 rounded bg-secondary-container flex items-center justify-center text-on-secondary-container">
                  <Wand2 className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-h2 font-bold text-primary-container">图像模型配置</h2>
                  <p className="text-body-md text-on-surface-variant">默认模型会用于脚本确认后的配图生成，审核页仍可按段切换。</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-md">
                {[
                  ['gpt-image-2', 'GPT Image 2'],
                  ['nano-banana-2', 'Nano Banana 2'],
                  ['seedream', 'Seedream'],
                ].map(([value, label]) => (
                  <button
                    key={value}
                    onClick={() => setDefaultImageModel(value as typeof defaultImageModel)}
                    className={`text-left p-md rounded border transition-colors ${
                      defaultImageModel === value
                        ? 'border-primary-container bg-primary-fixed'
                        : 'border-outline-variant bg-surface-container-low hover:bg-surface-container'
                    }`}
                  >
                    <span className="block text-label-md font-bold text-primary-container">{label}</span>
                    <span className="block text-caption text-on-surface-variant mt-xs">统一接口接入</span>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-md mt-md">
                {keyFields.map((item) => (
                  <div key={item.label}>
                    <label className="block text-label-sm font-bold text-on-surface-variant uppercase mb-xs">{item.label} Key</label>
                    <div className="flex items-center gap-sm bg-surface-container-low border border-outline-variant rounded px-md py-sm">
                      <KeyRound className="w-4 h-4 text-outline" />
                      <input
                        className="bg-transparent outline-none w-full text-body-md"
                        type="password"
                        placeholder="未配置"
                        value={apiKeys[item.key as keyof typeof apiKeys]}
                        onChange={(event) => setApiKeys({ ...apiKeys, [item.key]: event.target.value })}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-surface-container-lowest border border-outline-variant rounded p-lg">
              <div className="flex items-start gap-md mb-lg">
                <div className="w-10 h-10 rounded bg-tertiary-fixed flex items-center justify-center text-on-tertiary-fixed">
                  <Rss className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-h2 font-bold text-primary-container">热点来源配置</h2>
                  <p className="text-body-md text-on-surface-variant">用于 AI HOT REST API 接入，热点页会读取这里的模式和时间窗。</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-[1fr_180px_180px] gap-md">
                <div>
                  <label className="block text-label-sm font-bold text-on-surface-variant uppercase mb-xs">接口地址</label>
                  <input
                    className="w-full bg-surface-container-low border border-outline-variant rounded px-md py-sm text-body-md focus:ring-1 focus:ring-primary-container outline-none"
                    value={hotSource.endpoint}
                    onChange={(event) => setHotSource({ ...hotSource, endpoint: event.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-label-sm font-bold text-on-surface-variant uppercase mb-xs">读取模式</label>
                  <select
                    className="w-full bg-surface-container-low border border-outline-variant rounded px-md py-sm text-body-md focus:ring-1 focus:ring-primary-container outline-none"
                    value={hotSource.mode}
                    onChange={(event) => setHotSource({ ...hotSource, mode: event.target.value as typeof hotSource.mode })}
                  >
                    <option value="selected">精选</option>
                    <option value="all">全部</option>
                  </select>
                </div>
                <div>
                  <label className="block text-label-sm font-bold text-on-surface-variant uppercase mb-xs">时间窗/小时</label>
                  <input
                    className="w-full bg-surface-container-low border border-outline-variant rounded px-md py-sm text-body-md focus:ring-1 focus:ring-primary-container outline-none"
                    type="number"
                    min={1}
                    value={hotSource.sinceHours}
                    onChange={(event) => setHotSource({ ...hotSource, sinceHours: Number(event.target.value) })}
                  />
                </div>
              </div>

              <div className="mt-md">
                <label className="block text-label-sm font-bold text-on-surface-variant uppercase mb-xs">AI HOT Key（可选）</label>
                <div className="flex items-center gap-sm bg-surface-container-low border border-outline-variant rounded px-md py-sm">
                  <KeyRound className="w-4 h-4 text-outline" />
                  <input
                    className="bg-transparent outline-none w-full text-body-md"
                    type="password"
                    placeholder="匿名接口可留空"
                    value={apiKeys.aiHot}
                    onChange={(event) => setApiKeys({ ...apiKeys, aiHot: event.target.value })}
                  />
                </div>
              </div>
            </div>
          </section>

          <aside className="space-y-lg">
            <div className="bg-surface-container-lowest border border-outline-variant rounded p-lg">
              <div className="flex items-center gap-sm mb-md">
                <RadioTower className="w-5 h-5 text-primary-container" />
                <h2 className="text-h2 font-bold text-primary-container">平台账号</h2>
              </div>
              <div className="space-y-md">
                {[
                  ['douyin', '抖音'],
                  ['xiaohongshu', '小红书'],
                  ['bilibili', 'Bilibili'],
                  ['kuaishou', '快手'],
                ].map(([key, label]) => (
                  <div key={key}>
                    <label className="block text-label-sm font-bold text-on-surface-variant uppercase mb-xs">{label} account_name</label>
                    <input
                      className="w-full bg-surface-container-low border border-outline-variant rounded px-md py-sm text-body-md focus:ring-1 focus:ring-primary-container outline-none"
                      value={socialAccounts[key] || ''}
                      onChange={(event) => setSocialAccounts({ ...socialAccounts, [key]: event.target.value })}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-surface-container-lowest border border-outline-variant rounded p-lg">
              <div className="flex items-center gap-sm mb-md">
                <Palette className="w-5 h-5 text-primary-container" />
                <h2 className="text-h2 font-bold text-primary-container">提示词预览</h2>
              </div>
              <p className="text-body-md text-on-surface-variant bg-surface-container-low border border-outline-variant rounded p-md">
                人物在工作台前整理热点选题，{ipAlias}，{stylePrompt}
              </p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
