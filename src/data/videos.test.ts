import { describe, expect, it } from 'vitest'
import { getThumbnails, SHOWREEL, videos } from './videos'

describe('getThumbnails', () => {
  it('usa só a capa própria quando ela existe', () => {
    expect(getThumbnails({ id: 'abc', format: 'landscape', thumbnail: '/capa.jpg' })).toEqual(['/capa.jpg'])
  })

  it('no 16:9 tenta a capa grande e deixa a hqdefault de reserva', () => {
    expect(getThumbnails({ id: 'abc', format: 'landscape' })).toEqual([
      'https://i.ytimg.com/vi/abc/maxresdefault.jpg',
      'https://i.ytimg.com/vi/abc/hqdefault.jpg',
    ])
  })

  it('usa a capa oardefault no vertical', () => {
    expect(getThumbnails({ id: 'abc', format: 'portrait' })).toEqual(['https://i.ytimg.com/vi/abc/oardefault.jpg'])
  })
})

describe('lista de vídeos', () => {
  it.each(['talking-head', 'motion'] as const)('%s tem 1 vertical e 3 horizontais (D21)', (category) => {
    const formats = videos.filter((video) => video.category === category).map((video) => video.format)
    expect(formats.sort()).toEqual(['landscape', 'landscape', 'landscape', 'portrait'])
  })

  it('o showreel usa a capa local', () => {
    expect(getThumbnails(SHOWREEL)).toEqual(['/showreel.webp'])
  })

  it('não repete vídeo, nem o do topo', () => {
    const ids = [SHOWREEL.id, ...videos.map((video) => video.id)]
    expect(new Set(ids).size).toBe(ids.length)
  })
})
