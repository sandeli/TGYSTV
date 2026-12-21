import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'
import { DEFAULT_SETTINGS } from '@/shared/config/settings.config'
import { getPublicEnv } from '@/shared/config/runtimeEnv'

interface NetworkSettings {
  defaultTimeout: number
  defaultRetry: number
  concurrencyLimit: number
  isProxyEnabled: boolean
  proxyUrl: string
}

interface SearchSettings {
  isSearchHistoryEnabled: boolean
  isSearchHistoryVisible: boolean
  maxSearchHistoryCount: number
}

interface PlaybackSettings {
  isViewingHistoryEnabled: boolean
  isViewingHistoryVisible: boolean
  isAutoPlayEnabled: boolean
  defaultEpisodeOrder: 'asc' | 'desc'
  defaultVolume: number
  playerThemeColor: string
  maxViewingHistoryCount: number
  tmdbMatchCacheTTLHours: number
  isLoopEnabled: boolean
  isPipEnabled: boolean
  isAutoMiniEnabled: boolean
  isScreenshotEnabled: boolean
  isMobileGestureEnabled: boolean
  longPressPlaybackRate: number
  isFullscreenProgressHidden: boolean
  /** 是否启用弹幕（需配置弹幕接口地址才生效） */
  isDanmakuEnabled: boolean
  /** 用户自有弹幕接口地址（为空时用部署变量 TGYS_DANMAKU_API_URL） */
  danmakuApiUrl: string
  /** 弹幕速度倍率（0.2 - 2，越小越慢） */
  danmakuSpeed: number
  /** 弹幕不透明度（0.3 - 1） */
  danmakuOpacity: number
  /** 弹幕字号（px，14 - 32） */
  danmakuFontSize: number
  /** 弹幕字体（CSS font-family 值，空 = 播放器默认） */
  danmakuFontFamily: string
  /** 弹幕显示区域 [上边距, 下边距]（插件 margin：数字 px 或百分比如 '50%'） */
  danmakuMargin: [number | string, number | string]
  /** 弹幕颜色：colorful 全彩（默认，与 App 一致）/ original 接口原色 / 固定色 hex */
  danmakuColor: string
}

interface SystemSettings {
  tmdbEnabled: boolean
  tmdbApiToken: string
  tmdbApiBaseUrl: string
  tmdbImageBaseUrl: string
  isUpdateLogEnabled: boolean
  isScrollChromeAnimationEnabled: boolean
  tmdbLanguage: string
  tmdbImageQuality: 'low' | 'medium' | 'high'
}

interface SettingState {
  network: NetworkSettings
  search: SearchSettings
  playback: PlaybackSettings
  system: SystemSettings
}

interface SettingActions {
  // Network
  setNetworkSettings: (settings: Partial<NetworkSettings>) => void

  // Search
  setSearchSettings: (settings: Partial<SearchSettings>) => void

  // Playback
  setPlaybackSettings: (settings: Partial<PlaybackSettings>) => void

  // System
  setSystemSettings: (settings: Partial<SystemSettings>) => void

  // Reset
  resetSettings: () => void
}

type SettingStore = SettingState & SettingActions

export const useSettingStore = create<SettingStore>()(
  devtools(
    persist(
      immer<SettingStore>(set => ({
        network: DEFAULT_SETTINGS.network,
        search: DEFAULT_SETTINGS.search,
        playback: DEFAULT_SETTINGS.playback,
        system: DEFAULT_SETTINGS.system,

        setNetworkSettings: settings => {
          set(state => {
            state.network = { ...state.network, ...settings }
          })
        },

        setSearchSettings: settings => {
          set(state => {
            state.search = { ...state.search, ...settings }
          })
        },

        setPlaybackSettings: settings => {
          set(state => {
            state.playback = { ...state.playback, ...settings }
          })
        },

        setSystemSettings: settings => {
          set(state => {
            const merged = { ...state.system, ...settings }
            // 清空 token 且无环境变量 token 时，自动关闭 tmdbEnabled
            if (
              'tmdbApiToken' in settings &&
              !settings.tmdbApiToken &&
              !getPublicEnv('TGYS_TMDB_API_TOKEN')
            ) {
              merged.tmdbEnabled = false
            }
            state.system = merged
          })
        },

        resetSettings: () => {
          set(state => {
            state.network = DEFAULT_SETTINGS.network
            state.search = DEFAULT_SETTINGS.search
            state.playback = DEFAULT_SETTINGS.playback
            state.system = DEFAULT_SETTINGS.system
          })
        },
      })),
      {
        name: 'tgys-tv-setting-store',
        version: 18,
        migrate: (persistedState: unknown, version: number) => {
          const state = persistedState as Record<string, unknown>
          if (version < 2 && state.playback) {
            delete (state.playback as Record<string, unknown>).adFilteringEnabled
          }
          if (version < 3) {
            const playback = (state.playback ?? {}) as Record<string, unknown>
            playback.defaultVolume ??= DEFAULT_SETTINGS.playback.defaultVolume
            playback.playerThemeColor ??= DEFAULT_SETTINGS.playback.playerThemeColor
            playback.maxViewingHistoryCount ??= DEFAULT_SETTINGS.playback.maxViewingHistoryCount
            state.playback = playback

            const network = (state.network ?? {}) as Record<string, unknown>
            network.concurrencyLimit ??= DEFAULT_SETTINGS.network.concurrencyLimit
            state.network = network

            const system = (state.system ?? {}) as Record<string, unknown>
            system.tmdbLanguage ??= DEFAULT_SETTINGS.system.tmdbLanguage
            system.tmdbImageQuality ??= DEFAULT_SETTINGS.system.tmdbImageQuality
            state.system = system
          }
          if (version < 4) {
            // v3→v4: 搜索历史上限 + 播放器功能开关
            const search = (state.search ?? {}) as Record<string, unknown>
            search.maxSearchHistoryCount ??= DEFAULT_SETTINGS.search.maxSearchHistoryCount
            state.search = search

            const playback = (state.playback ?? {}) as Record<string, unknown>
            playback.isLoopEnabled ??= DEFAULT_SETTINGS.playback.isLoopEnabled
            playback.isPipEnabled ??= DEFAULT_SETTINGS.playback.isPipEnabled
            playback.isAutoMiniEnabled ??= DEFAULT_SETTINGS.playback.isAutoMiniEnabled
            playback.isScreenshotEnabled ??= DEFAULT_SETTINGS.playback.isScreenshotEnabled
            state.playback = playback
          }
          if (version < 5) {
            const network = (state.network ?? {}) as Record<string, unknown>
            network.isProxyEnabled ??= DEFAULT_SETTINGS.network.isProxyEnabled
            network.proxyUrl ??= DEFAULT_SETTINGS.network.proxyUrl
            state.network = network
          }
          if (version < 6) {
            const playback = (state.playback ?? {}) as Record<string, unknown>
            playback.tmdbMatchCacheTTLHours ??= DEFAULT_SETTINGS.playback.tmdbMatchCacheTTLHours
            state.playback = playback
          }
          if (version < 7) {
            const playback = (state.playback ?? {}) as Record<string, unknown>
            playback.isMobileGestureEnabled ??= DEFAULT_SETTINGS.playback.isMobileGestureEnabled
            state.playback = playback
          }
          if (version < 8) {
            const system = (state.system ?? {}) as Record<string, unknown>
            system.tmdbEnabled ??= DEFAULT_SETTINGS.system.tmdbEnabled
            state.system = system
          }
          if (version < 9) {
            const system = (state.system ?? {}) as Record<string, unknown>
            system.tmdbApiToken ??= ''
            state.system = system
          }
          if (version < 10) {
            const system = (state.system ?? {}) as Record<string, unknown>
            system.tmdbApiBaseUrl ??= DEFAULT_SETTINGS.system.tmdbApiBaseUrl
            system.tmdbImageBaseUrl ??= DEFAULT_SETTINGS.system.tmdbImageBaseUrl
            state.system = system
          }
          if (version < 11) {
            const system = (state.system ?? {}) as Record<string, unknown>
            system.isScrollChromeAnimationEnabled ??=
              DEFAULT_SETTINGS.system.isScrollChromeAnimationEnabled
            state.system = system
          }
          if (version < 12) {
            const playback = (state.playback ?? {}) as Record<string, unknown>
            playback.longPressPlaybackRate ??= DEFAULT_SETTINGS.playback.longPressPlaybackRate
            state.playback = playback
          }
          if (version < 13) {
            const playback = (state.playback ?? {}) as Record<string, unknown>
            playback.isFullscreenProgressHidden ??=
              DEFAULT_SETTINGS.playback.isFullscreenProgressHidden
            state.playback = playback
          }
          if (version < 18) {
            const playback = (state.playback ?? {}) as Record<string, unknown>
            playback.danmakuColor ??= DEFAULT_SETTINGS.playback.danmakuColor
            state.playback = playback
          }
          if (version < 17) {
            const playback = (state.playback ?? {}) as Record<string, unknown>
            playback.danmakuMargin ??= DEFAULT_SETTINGS.playback.danmakuMargin
            state.playback = playback
          }
          if (version < 16) {
            const playback = (state.playback ?? {}) as Record<string, unknown>
            playback.danmakuFontFamily ??= DEFAULT_SETTINGS.playback.danmakuFontFamily
            state.playback = playback
          }
          if (version < 15) {
            const playback = (state.playback ?? {}) as Record<string, unknown>
            playback.isDanmakuEnabled ??= DEFAULT_SETTINGS.playback.isDanmakuEnabled
            playback.danmakuApiUrl ??= DEFAULT_SETTINGS.playback.danmakuApiUrl
            playback.danmakuSpeed ??= DEFAULT_SETTINGS.playback.danmakuSpeed
            playback.danmakuOpacity ??= DEFAULT_SETTINGS.playback.danmakuOpacity
            playback.danmakuFontSize ??= DEFAULT_SETTINGS.playback.danmakuFontSize
            state.playback = playback
          }
          if (version < 14) {
            const system = (state.system ?? {}) as Record<string, unknown>
            if (!system.tmdbApiToken && DEFAULT_SETTINGS.system.tmdbApiToken) {
              system.tmdbApiToken = DEFAULT_SETTINGS.system.tmdbApiToken
            }
            state.system = system
          }
          return state
        },
      },
    ),
    {
      name: 'SettingStore',
    },
  ),
)
