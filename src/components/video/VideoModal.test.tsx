import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LanguageProvider } from '@/i18n/LanguageProvider'
import { VideoModal } from './VideoModal'

function setup(cover?: string) {
  localStorage.setItem('war-language', 'pt')
  const user = userEvent.setup()
  render(
    <LanguageProvider>
      <VideoModal
        videoId="abc123"
        title="Showreel"
        meta="War Editor · Showreel"
        cover={cover}
        trigger={<button type="button">Abrir</button>}
      />
    </LanguageProvider>,
  )
  return { user, trigger: screen.getByRole('button', { name: 'Abrir' }) }
}

describe('VideoModal', () => {
  beforeEach(() => localStorage.clear())

  it('abre com o vídeo, o título e o foco no Fechar', async () => {
    const { user, trigger } = setup()
    await user.click(trigger)

    expect(await screen.findByRole('dialog', { name: 'Showreel' })).toBeInTheDocument()
    expect(screen.getByTitle('Showreel')).toHaveAttribute(
      'src',
      expect.stringContaining('youtube-nocookie.com/embed/abc123'),
    )
    expect(screen.getByRole('button', { name: /fechar/i })).toHaveFocus()
  })

  // Cursor da mão (#65): o iframe não avisa a página quando o mouse entra, então a borda do player é zona nativa
  it('marca o quadro do player como zona do cursor do sistema', async () => {
    const { user, trigger } = setup()
    await user.click(trigger)
    const iframe = await screen.findByTitle('Showreel')
    expect(iframe.parentElement).toHaveAttribute('data-cursor', 'native')
  })

  it('fecha com Esc, remove o iframe e devolve o foco ao gatilho', async () => {
    const { user, trigger } = setup()
    await user.click(trigger)
    await screen.findByRole('dialog')

    await user.keyboard('{Escape}')

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(screen.queryByTitle('Showreel')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  describe('movimento do quadro (D24)', () => {
    // O jsdom não tem Web Animations: cada animation criada fica à espera de um "terminou" manual
    let finishers: Array<() => void>
    let animate: ReturnType<typeof vi.fn>

    function stubMotion({ desktop = true, reduced = false } = {}) {
      finishers = []
      animate = vi.fn(() => {
        let done!: () => void
        const finished = new Promise<Animation>((resolve) => {
          done = () => resolve({} as Animation)
        })
        finishers.push(done)
        return { finished, cancel: vi.fn() }
      })
      Element.prototype.animate = animate as unknown as typeof Element.prototype.animate
      vi.stubGlobal('matchMedia', (query: string) => ({
        matches: query.includes('reduce') ? reduced : desktop,
      }))
    }

    afterEach(() => {
      vi.unstubAllGlobals()
      // o jsdom não define animate: voltamos ao estado original
      delete (Element.prototype as { animate?: unknown }).animate
    })

    it('só monta o player depois que o movimento termina', async () => {
      stubMotion()
      const { user, trigger } = setup()
      await user.click(trigger)
      await screen.findByRole('dialog')

      expect(animate).toHaveBeenCalledTimes(1)
      expect(screen.queryByTitle('Showreel')).not.toBeInTheDocument()

      finishers[0]()
      expect(await screen.findByTitle('Showreel')).toBeInTheDocument()
    })

    it('ao fechar, tira o player na hora e só desmonta quando a volta termina', async () => {
      stubMotion()
      const { user, trigger } = setup()
      await user.click(trigger)
      await screen.findByRole('dialog')
      finishers[0]()
      await screen.findByTitle('Showreel')

      await user.keyboard('{Escape}')

      await waitFor(() => expect(screen.queryByTitle('Showreel')).not.toBeInTheDocument())
      expect(animate).toHaveBeenCalledTimes(2) // abrir e voltar
      expect(screen.getByRole('dialog')).toBeInTheDocument() // o quadro ainda está voltando

      finishers[1]()
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
      expect(trigger).toHaveFocus()
    })

    it('com movimento reduzido não anima e o player entra na hora', async () => {
      stubMotion({ reduced: true })
      const { user, trigger } = setup()
      await user.click(trigger)

      expect(await screen.findByTitle('Showreel')).toBeInTheDocument()
      expect(animate).not.toHaveBeenCalled()
    })

    it('mostra a capa do card por baixo do player', async () => {
      const { user, trigger } = setup('https://img.example/capa.jpg')
      await user.click(trigger)

      const dialog = await screen.findByRole('dialog')
      expect(dialog.querySelector('img')).toHaveAttribute('src', 'https://img.example/capa.jpg')
    })
  })
})
