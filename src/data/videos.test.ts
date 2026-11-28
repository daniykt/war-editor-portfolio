import { describe, expect, it } from 'vitest'
import { getThumbnail } from './videos'

describe('getThumbnail', () => {
  it('usa a capa própria quando ela existe', () => {
    expect(getThumbnail({ id: 'abc', format: 'landscape', thumbnail: '/capa.jpg' })).toBe('/capa.jpg')
  })

  it('usa a capa hqdefault do YouTube no 16:9', () => {
    expect(getThumbnail({ id: 'abc', format: 'landscape' })).toBe('https://i.ytimg.com/vi/abc/hqdefault.jpg')
  })

  it('usa a capa oardefault do YouTube no reel', () => {
    expect(getThumbnail({ id: 'abc', format: 'portrait' })).toBe('https://i.ytimg.com/vi/abc/oardefault.jpg')
  })
})
