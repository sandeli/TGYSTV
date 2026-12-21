import { useState } from 'react'
import { useSettingStore } from '@/shared/store/settingStore'
import { useApiStore } from '@/shared/store/apiStore'
import { useAuthStore } from '@/shared/store/authStore'
import { useTmdbEnabled } from '@/shared/hooks/useTmdbMode'
import { clearBusinessCaches } from '@/shared/lib/cache/businessCache'
import { ConfirmModal } from '@/shared/components/common/ConfirmModal'
import { Switch } from '@/shared/components/ui/switch'
import { Input } from '@/shared/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select'
import { toast } from 'sonner'
import {
  Database,
  Gauge,
  ListFilter,
  MessagesSquare,
  Monitor,
  Palette,
  PlaySquare,
  Settings2,
  Timer,
  Trash2,
  Volume2,
} from 'lucide-react'
import { getPublicEnv } from '@/shared/config/runtimeEnv'
import { Button } from '@/shared/components/ui/button'
import { SettingsItem, SettingsPageShell, SettingsSection } from '../common'
import { TvboxSection } from './TvboxSection'

export default function PlaybackSettings() {
  const { playback, setPlaybackSettings } = useSettingStore()
  const { adFilteringEnabled, setAdFilteringEnabled } = useApiStore()
  const tmdbEnabled = useTmdbEnabled()
  const [confirmClearCacheOpen, setConfirmClearCacheOpen] = useState(false)
  const danmakuEnvUrl = (getPublicEnv('TGYS_DANMAKU_API_URL') ?? '').trim()
  // 站点默认接口：管理员后台设置优先于部署变量（与播放器实际解析顺序一致）
  const danmakuSiteUrl = useAuthStore(
    state => state.authConfig?.siteBehavior?.danmakuApiUrl ?? '',
  ).trim()
  const danmakuDefaultUrl = danmakuSiteUrl || danmakuEnvUrl

  return (
    <SettingsPageShell
      title="播放设置"
      description="按你的观看习惯组合播放行为与剧集展示方式。"
      showHeader={false}
    >
      <SettingsSection
        title="播放行为"
        description="控制自动续播、观看记录和广告片段过滤。"
        icon={<PlaySquare className="size-4" />}
        tone="violet"
      >
        <SettingsItem
          title="开启观看记录"
          description="自动记录您的观看进度，便于下次续播。"
          controlClassName="self-end mt-1"
          control={
            <Switch
              checked={playback.isViewingHistoryEnabled}
              onCheckedChange={checked => setPlaybackSettings({ isViewingHistoryEnabled: checked })}
            />
          }
        />
        <SettingsItem
          title="详情页显示观看进度"
          description="在媒体详情页展示已观看剧集与当前进度。"
          controlClassName="self-end mt-1"
          control={
            <Switch
              checked={playback.isViewingHistoryVisible}
              onCheckedChange={checked => setPlaybackSettings({ isViewingHistoryVisible: checked })}
            />
          }
        />
        <SettingsItem
          title="自动续播下一集"
          description="当前一集播放完毕后自动切换到下一集。"
          controlClassName="self-end mt-1"
          control={
            <Switch
              checked={playback.isAutoPlayEnabled}
              onCheckedChange={checked => setPlaybackSettings({ isAutoPlayEnabled: checked })}
            />
          }
        />
        <SettingsItem
          title="跳过切片广告"
          description="尝试检测并跳过 #EXT-X-DISCONTINUITY 标记的广告片段。"
          controlClassName="self-end mt-1"
          control={
            <Switch
              checked={adFilteringEnabled}
              onCheckedChange={checked => setAdFilteringEnabled(checked)}
            />
          }
        />
      </SettingsSection>

      <SettingsSection
        title="播放器外观"
        description="自定义播放器的默认音量、主题色和记录上限。"
        icon={<Monitor className="size-4" />}
        tone="cyan"
      >
        <SettingsItem
          title="默认音量"
          description="新播放页的初始音量（0~1），修改后下次打开播放页生效。"
          control={
            <div className="relative w-full sm:w-48">
              <Volume2 className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
              <Input
                type="number"
                min={0}
                max={1}
                step={0.1}
                className="pl-9"
                value={playback.defaultVolume}
                onChange={e => {
                  const val = Number.parseFloat(e.target.value)
                  if (!Number.isNaN(val)) {
                    setPlaybackSettings({ defaultVolume: Math.min(1, Math.max(0, val)) })
                  }
                }}
              />
            </div>
          }
        />
        <SettingsItem
          title="播放器主题色"
          description="进度条、高亮等 UI 元素的颜色，下次打开播放页生效。"
          control={
            <div className="flex items-center gap-2">
              <Palette className="text-muted-foreground size-4" />
              <input
                type="color"
                className="border-border size-9 cursor-pointer rounded-md border bg-transparent p-0.5"
                value={playback.playerThemeColor}
                onChange={e => setPlaybackSettings({ playerThemeColor: e.target.value })}
              />
              <span className="text-muted-foreground text-xs">{playback.playerThemeColor}</span>
            </div>
          }
        />
        <SettingsItem
          title="观看历史上限"
          description="最多保留的观看记录条数，超出后自动清除最早的记录。"
          control={
            <div className="w-full sm:w-48">
              <Input
                type="number"
                min={10}
                max={500}
                step={10}
                value={playback.maxViewingHistoryCount}
                onChange={e =>
                  setPlaybackSettings({
                    maxViewingHistoryCount: Number.parseInt(e.target.value, 10) || 50,
                  })
                }
              />
            </div>
          }
        />
      </SettingsSection>

      <SettingsSection
        title="播放器功能"
        description="控制播放器内置功能的启用状态，修改后下次打开播放页生效。"
        icon={<Settings2 className="size-4" />}
        tone="rose"
      >
        <SettingsItem
          title="循环播放"
          description="单集播放完毕后自动重头开始。"
          controlClassName="self-end mt-1"
          control={
            <Switch
              checked={playback.isLoopEnabled}
              onCheckedChange={checked => setPlaybackSettings({ isLoopEnabled: checked })}
            />
          }
        />
        <SettingsItem
          title="画中画"
          description="允许将视频以悬浮小窗形式播放。"
          controlClassName="self-end mt-1"
          control={
            <Switch
              checked={playback.isPipEnabled}
              onCheckedChange={checked => setPlaybackSettings({ isPipEnabled: checked })}
            />
          }
        />
        <SettingsItem
          title="自动迷你播放器"
          description="页面滚动时自动将视频缩小为迷你播放器。"
          controlClassName="self-end mt-1"
          control={
            <Switch
              checked={playback.isAutoMiniEnabled}
              onCheckedChange={checked => setPlaybackSettings({ isAutoMiniEnabled: checked })}
            />
          }
        />
        <SettingsItem
          title="移动端手势操作"
          description="仅在移动端网页全屏下启用滑动、双击和长按手势。"
          controlClassName="self-end mt-1"
          control={
            <Switch
              checked={playback.isMobileGestureEnabled}
              onCheckedChange={checked => setPlaybackSettings({ isMobileGestureEnabled: checked })}
            />
          }
        />
        <SettingsItem
          title="长按倍速倍率"
          description="设置移动端长按时的播放倍率，范围 1~5，支持 0.5 步进。"
          control={
            <div className="relative w-full sm:w-44">
              <Input
                type="number"
                min={1}
                max={5}
                step={0.5}
                value={playback.longPressPlaybackRate}
                onChange={e => {
                  const val = Number.parseFloat(e.target.value)
                  if (Number.isNaN(val)) return
                  setPlaybackSettings({
                    longPressPlaybackRate: Math.max(1, Math.min(5, val)),
                  })
                }}
              />
            </div>
          }
        />
        <SettingsItem
          title="全屏隐藏收起态进度条"
          description="开启后在网页全屏/系统全屏时隐藏操作栏收起后的底部迷你进度条。"
          controlClassName="self-end mt-1"
          control={
            <Switch
              checked={playback.isFullscreenProgressHidden}
              onCheckedChange={checked =>
                setPlaybackSettings({ isFullscreenProgressHidden: checked })
              }
            />
          }
        />
        <SettingsItem
          title="截图"
          description="在播放器中显示截图按钮。"
          controlClassName="self-end mt-1"
          control={
            <Switch
              checked={playback.isScreenshotEnabled}
              onCheckedChange={checked => setPlaybackSettings({ isScreenshotEnabled: checked })}
            />
          }
        />
      </SettingsSection>

      {tmdbEnabled && (
        <SettingsSection
          title="TMDB 匹配缓存"
          description="缓存详情页和播放器的匹配结果，减少重复检索。"
          icon={<Database className="size-4" />}
          tone="sky"
        >
          <SettingsItem
            title="缓存过期时长（小时）"
            description="缓存超过该时长后自动失效并重新请求，范围 1~168 小时。"
            control={
              <div className="w-full sm:w-48">
                <Input
                  type="number"
                  min={1}
                  max={168}
                  step={1}
                  value={playback.tmdbMatchCacheTTLHours}
                  onChange={e => {
                    const inputVal = Number.parseInt(e.target.value, 10)
                    if (Number.isNaN(inputVal)) return
                    setPlaybackSettings({
                      tmdbMatchCacheTTLHours: Math.max(1, Math.min(168, inputVal)),
                    })
                  }}
                />
              </div>
            }
          />
          <SettingsItem
            title="清空匹配缓存"
            description="立即清除 TMDB 匹配缓存。当前仅清理匹配缓存，后续会纳入更多业务缓存。"
            control={
              <Button
                variant="outline"
                size="sm"
                className="h-8 px-3"
                onClick={() => setConfirmClearCacheOpen(true)}
              >
                <Trash2 className="size-4" />
                清空缓存
              </Button>
            }
          />
        </SettingsSection>
      )}

      {tmdbEnabled && (
        <ConfirmModal
          isOpen={confirmClearCacheOpen}
          onClose={() => setConfirmClearCacheOpen(false)}
          onConfirm={() => {
            clearBusinessCaches()
            toast.success('已清空 TMDB 匹配缓存')
          }}
          title="确认清空 TMDB 匹配缓存？"
          description="此操作会删除所有已缓存的 TMDB 匹配结果。下次进入详情页或播放器时将重新请求匹配数据。"
          confirmText="确认清空"
          isDestructive
        />
      )}

      <SettingsSection
        title="剧集展示"
        description="定义详情页剧集列表排序与信息呈现方式。"
        icon={<ListFilter className="size-4" />}
        tone="amber"
      >
        <SettingsItem
          title="剧集默认显示顺序"
          description="影响详情页剧集列表的默认排列顺序。"
          control={
            <div className="w-full sm:w-[220px]">
              <Select
                value={playback.defaultEpisodeOrder}
                onValueChange={(value: 'asc' | 'desc') =>
                  setPlaybackSettings({ defaultEpisodeOrder: value })
                }
              >
                <SelectTrigger id="order" className="w-full">
                  <SelectValue placeholder="选择顺序" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="asc">
                    <div className="flex items-center gap-2">
                      <Gauge className="size-4" />
                      正序（1, 2, 3...）
                    </div>
                  </SelectItem>
                  <SelectItem value="desc">
                    <div className="flex items-center gap-2">
                      <Timer className="size-4" />
                      倒序（..., 3, 2, 1）
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          }
        />
      </SettingsSection>
      <SettingsSection
        title="弹幕"
        description="播放时按片名与集数自动匹配弹幕。接口地址留空时使用站点默认接口（管理员后台设置优先，其次部署变量），都没有则不启用。"
        icon={<MessagesSquare className="size-4" />}
        tone="emerald"
      >
        <SettingsItem
          title="启用弹幕"
          description="打开后，播放页自动加载匹配到的弹幕，修改后下次打开播放页生效。"
          controlClassName="self-end mt-1"
          control={
            <Switch
              checked={playback.isDanmakuEnabled}
              onCheckedChange={checked => setPlaybackSettings({ isDanmakuEnabled: checked })}
            />
          }
        />
        <SettingsItem
          title="弹幕接口地址"
          description={
            danmakuDefaultUrl
              ? '留空时使用站点默认接口（地址不在此显示）。'
              : '填你自己的弹弹play 兼容接口地址；站点未配置默认接口，不填则无弹幕。'
          }
          control={
            <div className="w-full sm:w-72">
              <Input
                type="text"
                placeholder="https://danmaku.example.com"
                value={playback.danmakuApiUrl}
                onChange={e => setPlaybackSettings({ danmakuApiUrl: e.target.value })}
              />
            </div>
          }
        />
        <SettingsItem
          title="弹幕速度"
          description="滚动速度倍率（0.2 ~ 2），越小滚动越慢，下次打开播放页生效。"
          control={
            <div className="w-full sm:w-48">
              <Input
                type="number"
                min={0.2}
                max={2}
                step={0.1}
                value={playback.danmakuSpeed}
                onChange={e => {
                  const val = Number.parseFloat(e.target.value)
                  if (!Number.isNaN(val)) {
                    setPlaybackSettings({ danmakuSpeed: Math.min(2, Math.max(0.2, val)) })
                  }
                }}
              />
            </div>
          }
        />
        <SettingsItem
          title="弹幕不透明度"
          description="弹幕文字的不透明度（0 ~ 1），下次打开播放页生效。"
          control={
            <div className="w-full sm:w-48">
              <Input
                type="number"
                min={0}
                max={1}
                step={0.05}
                value={playback.danmakuOpacity}
                onChange={e => {
                  const val = Number.parseFloat(e.target.value)
                  if (!Number.isNaN(val)) {
                    setPlaybackSettings({ danmakuOpacity: Math.min(1, Math.max(0, val)) })
                  }
                }}
              />
            </div>
          }
        />
        <SettingsItem
          title="弹幕字号"
          description="弹幕文字大小（14 ~ 32 px），下次打开播放页生效。"
          control={
            <div className="w-full sm:w-48">
              <Input
                type="number"
                min={14}
                max={32}
                step={1}
                value={playback.danmakuFontSize}
                onChange={e => {
                  const val = Number.parseInt(e.target.value, 10)
                  if (!Number.isNaN(val)) {
                    setPlaybackSettings({ danmakuFontSize: Math.min(32, Math.max(14, val)) })
                  }
                }}
              />
            </div>
          }
        />
        <SettingsItem
          title="弹幕颜色"
          description="全彩为每条弹幕随机配色（与 App 一致，同一条颜色恒定）；原色用接口自带颜色；也可固定一种颜色。下次打开播放页生效。"
          control={
            <div className="w-full sm:w-[220px]">
              <Select
                value={playback.danmakuColor || 'colorful'}
                onValueChange={value => setPlaybackSettings({ danmakuColor: value })}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="选择颜色" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="colorful">全彩（随机配色）</SelectItem>
                  <SelectItem value="original">原色（接口自带）</SelectItem>
                  <SelectItem value="#FFFFFF">白色</SelectItem>
                  <SelectItem value="#FFD43B">黄色</SelectItem>
                  <SelectItem value="#69DB7C">绿色</SelectItem>
                  <SelectItem value="#4DABF7">蓝色</SelectItem>
                  <SelectItem value="#F783AC">粉色</SelectItem>
                </SelectContent>
              </Select>
            </div>
          }
        />
        <SettingsItem
          title="弹幕字体"
          description="弹幕统一带深色描边保证清晰；字体以黑体系为主（能不能显示取决于设备装没装），下次打开播放页生效。"
          control={
            <div className="w-full sm:w-[220px]">
              <Select
                value={playback.danmakuFontFamily || '__default__'}
                onValueChange={value =>
                  setPlaybackSettings({
                    danmakuFontFamily: value === '__default__' ? '' : value,
                  })
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="选择字体" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__default__">默认（清晰黑体）</SelectItem>
                  <SelectItem value="Microsoft YaHei, PingFang SC, sans-serif">
                    微软雅黑 / 苹方
                  </SelectItem>
                  <SelectItem value="SimHei, Microsoft YaHei, sans-serif">黑体（更粗）</SelectItem>
                  <SelectItem value="Noto Sans CJK SC, Microsoft YaHei, sans-serif">
                    思源黑体
                  </SelectItem>
                  <SelectItem value="ui-monospace, Menlo, Consolas, monospace">等宽</SelectItem>
                </SelectContent>
              </Select>
            </div>
          }
        />
      </SettingsSection>
      <TvboxSection />
    </SettingsPageShell>
  )
}
