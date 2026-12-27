import { buildCmsPlayPath, buildTmdbPlayPath } from './routes'
import type { ViewingHistoryItem } from '@/shared/types'

type TmdbHistoryItem = ViewingHistoryItem & {
  recordType: 'tmdb'
  tmdbMediaType: 'movie' | 'tv'
  tmdbId: number
}

const getNormalizedSeasonNumber = (item: ViewingHistoryItem): number | null => {
  if (item.tmdbMediaType !== 'tv') return null
  return item.tmdbSeasonNumber ?? null
}

export const isTmdbHistoryItem = (item: ViewingHistoryItem): item is TmdbHistoryItem => {
  return (
    item.recordType === 'tmdb' &&
    (item.tmdbMediaType === 'movie' || item.tmdbMediaType === 'tv') &&
    typeof item.tmdbId === 'number'
  )
}

export const getHistoryItemKey = (item: ViewingHistoryItem): string => {
  if (isTmdbHistoryItem(item)) {
    return `tmdb::${item.tmdbMediaType}::${item.tmdbId}::${getNormalizedSeasonNumber(item) ?? 'none'}::${item.episodeIndex}`
  }

  return `cms::${item.sourceCode}::${item.vodId}::${item.episodeIndex}`
}

export const getHistorySeriesKey = (item: ViewingHistoryItem): string => {
  if (isTmdbHistoryItem(item)) {
    return `tmdb::${item.tmdbMediaType}::${item.tmdbId}`
  }

  return `cms::${item.sourceCode}::${item.vodId}`
}

export const buildHistoryPlayPath = (item: ViewingHistoryItem): string => {
  if (isTmdbHistoryItem(item)) {
    return buildTmdbPlayPath(item.tmdbMediaType, item.tmdbId, {
      sourceCode: item.sourceCode,
      vodId: item.vodId,
      episodeIndex: item.episodeIndex,
      seasonNumber: item.tmdbMediaType === 'tv' ? item.tmdbSeasonNumber ?? undefined : undefined,
    })
  }

  return buildCmsPlayPath(item.sourceCode, item.vodId, item.episodeIndex)
}

/** 历史合并键：同名视为同一部剧（不同源/不同集只展示一张卡） */
export const getHistoryTitleKey = (item: ViewingHistoryItem): string =>
  item.title.trim().toLowerCase()

/**
 * 按片名合并观看历史：同一部剧只保留最近观看的一条（点开续播该集），
 * 其余集数记录仍留在存储里供播放页按集恢复进度，展示层不再重复出卡。
 */
export const mergeViewingHistoryByTitle = (
  items: ViewingHistoryItem[],
): ViewingHistoryItem[] => {
  const seen = new Set<string>()
  const merged: ViewingHistoryItem[] = []
  for (const item of [...items].sort((a, b) => b.timestamp - a.timestamp)) {
    const key = getHistoryTitleKey(item)
    if (seen.has(key)) continue
    seen.add(key)
    merged.push(item)
  }
  return merged
}
