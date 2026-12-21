import { INITIAL_CONFIG } from './initialConfig'
import { getPublicEnv } from './runtimeEnv'

const envSettings = INITIAL_CONFIG?.settings
const DEFAULT_TMDB_API_BASE_URL = 'https://api.themoviedb.org/3'
const DEFAULT_TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/'

export const DEFAULT_SETTINGS = {
  network: {
    defaultTimeout: envSettings?.network?.defaultTimeout ?? 3000,
    defaultRetry: envSettings?.network?.defaultRetry ?? 3,
    concurrencyLimit: envSettings?.network?.concurrencyLimit ?? 3,
    isProxyEnabled: envSettings?.network?.isProxyEnabled ?? true,
    proxyUrl: envSettings?.network?.proxyUrl ?? '/proxy?url=',
  },
  search: {
    isSearchHistoryEnabled: envSettings?.search?.isSearchHistoryEnabled ?? true,
    isSearchHistoryVisible: envSettings?.search?.isSearchHistoryVisible ?? true,
    maxSearchHistoryCount: envSettings?.search?.maxSearchHistoryCount ?? 20,
  },
  playback: {
    isViewingHistoryEnabled: envSettings?.playback?.isViewingHistoryEnabled ?? true,
    isViewingHistoryVisible: envSettings?.playback?.isViewingHistoryVisible ?? true,
    isAutoPlayEnabled: envSettings?.playback?.isAutoPlayEnabled ?? false,
    defaultEpisodeOrder: envSettings?.playback?.defaultEpisodeOrder ?? 'asc',
    defaultVolume: envSettings?.playback?.defaultVolume ?? 0.7,
    playerThemeColor: envSettings?.playback?.playerThemeColor ?? '#ef4444',
    maxViewingHistoryCount: envSettings?.playback?.maxViewingHistoryCount ?? 50,
    tmdbMatchCacheTTLHours: envSettings?.playback?.tmdbMatchCacheTTLHours ?? 24,
    isLoopEnabled: envSettings?.playback?.isLoopEnabled ?? false,
    isPipEnabled: envSettings?.playback?.isPipEnabled ?? true,
    isAutoMiniEnabled: envSettings?.playback?.isAutoMiniEnabled ?? true,
    isScreenshotEnabled: envSettings?.playback?.isScreenshotEnabled ?? true,
    isMobileGestureEnabled: envSettings?.playback?.isMobileGestureEnabled ?? true,
    longPressPlaybackRate: envSettings?.playback?.longPressPlaybackRate ?? 2,
    isFullscreenProgressHidden: envSettings?.playback?.isFullscreenProgressHidden ?? false,
    isDanmakuEnabled: envSettings?.playback?.isDanmakuEnabled ?? true,
    danmakuApiUrl: envSettings?.playback?.danmakuApiUrl ?? '',
    danmakuSpeed: envSettings?.playback?.danmakuSpeed ?? 1,
    danmakuOpacity: envSettings?.playback?.danmakuOpacity ?? 1,
    danmakuFontSize: envSettings?.playback?.danmakuFontSize ?? 20,
    danmakuFontFamily: envSettings?.playback?.danmakuFontFamily ?? '',
    danmakuMargin: envSettings?.playback?.danmakuMargin ?? [10, 10],
    danmakuColor: envSettings?.playback?.danmakuColor ?? 'colorful',
  },
  system: {
    tmdbEnabled:
      envSettings?.system?.tmdbEnabled ??
      Boolean(envSettings?.system?.tmdbApiToken || getPublicEnv('TGYS_TMDB_API_TOKEN')),
    tmdbApiToken: envSettings?.system?.tmdbApiToken ?? '',
    tmdbApiBaseUrl:
      envSettings?.system?.tmdbApiBaseUrl ??
      getPublicEnv('TGYS_TMDB_API_BASE_URL') ??
      DEFAULT_TMDB_API_BASE_URL,
    tmdbImageBaseUrl:
      envSettings?.system?.tmdbImageBaseUrl ??
      getPublicEnv('TGYS_TMDB_IMAGE_BASE_URL') ??
      DEFAULT_TMDB_IMAGE_BASE_URL,
    isUpdateLogEnabled: envSettings?.system?.isUpdateLogEnabled ?? false,
    isScrollChromeAnimationEnabled: envSettings?.system?.isScrollChromeAnimationEnabled ?? false,
    tmdbLanguage: envSettings?.system?.tmdbLanguage ?? 'zh-CN',
    tmdbImageQuality: (envSettings?.system?.tmdbImageQuality ?? 'medium') as
      | 'low'
      | 'medium'
      | 'high',
  },
}
