import type { TranslationKey } from '@/i18n/types'

export type VideoFormat = 'landscape' | 'portrait'
export type VideoCategory = 'talking-head' | 'motion'

export type Video = {
  id: string // ID do YouTube (o trecho depois de v= ou de /shorts/)
  titleKey: TranslationKey
  category: VideoCategory
  format: VideoFormat
  thumbnail?: string // opcional: capa própria em vez da do YouTube
}

// Os títulos ficam em src/i18n/pt.json e en.json
export const videos: readonly Video[] = [
  { id: 'SmUtlii7iT8', titleKey: 'videos.th1.title', category: 'talking-head', format: 'portrait' },
  { id: 'qqqibaB-rbk', titleKey: 'videos.th2.title', category: 'talking-head', format: 'landscape' },
  { id: 'uDB9e9qUeH4', titleKey: 'videos.th3.title', category: 'talking-head', format: 'landscape' },
  { id: 'ApgRVtDgl7M', titleKey: 'videos.th4.title', category: 'talking-head', format: 'landscape' },
  { id: 'g7SNBUlZRZQ', titleKey: 'videos.mo1.title', category: 'motion', format: 'portrait' },
  { id: 'scu7YDEU5kc', titleKey: 'videos.mo2.title', category: 'motion', format: 'landscape' },
  { id: 'tfsiIacPvfI', titleKey: 'videos.mo3.title', category: 'motion', format: 'landscape' },
  { id: 'ZZe3TkmJmP8', titleKey: 'videos.mo4.title', category: 'motion', format: 'landscape' },
]

// Fica fora da lista: não pertence a nenhuma seção e é sempre o 00
export const SHOWREEL = {
  id: 'r_uNT8lOPr0',
  titleKey: 'hero.videoTitle',
  format: 'landscape',
  thumbnail: '/showreel.webp', // capa local, com preload no index.html
} satisfies Omit<Video, 'category'>

// Capas em ordem de preferência: o card tenta a primeira e cai para a próxima se ela não existir
export function getThumbnails({ id, format, thumbnail }: Pick<Video, 'id' | 'format' | 'thumbnail'>): readonly string[] {
  if (thumbnail) return [thumbnail]
  const base = `https://i.ytimg.com/vi/${id}`
  if (format === 'portrait') return [`${base}/oardefault.jpg`]
  // maxresdefault (1280x720) não existe em todo vídeo; hqdefault (480x360) sempre existe
  return [`${base}/maxresdefault.jpg`, `${base}/hqdefault.jpg`]
}
