import { render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'

import { VideoSection } from '@/components/video/VideoSection'
import type { Video, VideoCategory, VideoFormat } from '@/data/videos'
import { LanguageProvider } from '@/i18n/LanguageProvider'

// Fábrica de vídeos de teste: só o que importa para a regra (categoria e formato)
const video = (id: string, category: VideoCategory, format: VideoFormat): Video => ({
  id,
  category,
  format,
  titleKey: 'videos.th1.title',
})

function renderSection(source: readonly Video[], category: VideoCategory = 'talking-head') {
  localStorage.setItem('war-language', 'pt')
  return render(
    <LanguageProvider>
      <VideoSection
        id="work"
        number={1}
        category={category}
        titleKey="sections.talkingHead.title"
        source={source}
      />
    </LanguageProvider>,
  )
}

describe('VideoSection', () => {
  beforeEach(() => localStorage.clear())

  it('limita os vídeos 16:9 a 3 por seção', () => {
    renderSection([
      video('aaa', 'talking-head', 'landscape'),
      video('bbb', 'talking-head', 'landscape'),
      video('ccc', 'talking-head', 'landscape'),
      video('ddd', 'talking-head', 'landscape'),
    ])
    expect(screen.getAllByRole('listitem')).toHaveLength(3)
  })

  it('mostra só os vídeos da categoria pedida', () => {
    renderSection([
      video('aaa', 'talking-head', 'landscape'),
      video('bbb', 'motion', 'landscape'),
      video('ccc', 'talking-head', 'landscape'),
    ])
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
  })

  it('coloca o vertical como 01, antes dos horizontais', () => {
    renderSection(
      [
        video('aaa', 'motion', 'landscape'),
        video('bbb', 'motion', 'landscape'),
        video('ccc', 'motion', 'portrait'),
        video('ddd', 'motion', 'landscape'),
      ],
      'motion',
    )
    const items = screen.getAllByRole('listitem')
    expect(items.map((item) => item.querySelector('img')?.getAttribute('src')?.split('/')[4])).toEqual([
      'ccc',
      'aaa',
      'bbb',
      'ddd',
    ])
    expect(within(items[0]).getAllByText('01').length).toBeGreaterThan(0)
    expect(within(items[3]).getAllByText('04').length).toBeGreaterThan(0)
  })

  it('usa uma lista só, com no máximo 1 vertical', () => {
    renderSection([
      video('aaa', 'talking-head', 'portrait'),
      video('bbb', 'talking-head', 'portrait'),
      video('ccc', 'talking-head', 'landscape'),
    ])
    expect(screen.getAllByRole('list')).toHaveLength(1)
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
  })

  it('é uma região rotulada pelo título do capítulo', () => {
    renderSection([video('aaa', 'talking-head', 'landscape')])
    const heading = screen.getByRole('heading', { level: 2 })
    const section = heading.closest('section')
    expect(section).toHaveAttribute('id', 'work')
    expect(section).toHaveAttribute('aria-labelledby', heading.id)
  })

  it('mantém o título e não cria listas quando a categoria não tem vídeos', () => {
    renderSection([video('aaa', 'motion', 'landscape')], 'talking-head')
    expect(screen.getByRole('heading', { level: 2 })).toBeInTheDocument()
    expect(screen.queryAllByRole('list')).toHaveLength(0)
  })
})
