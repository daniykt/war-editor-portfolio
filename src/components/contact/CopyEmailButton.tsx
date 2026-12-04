import { m, useReducedMotion } from 'motion/react'
import { useCopyToClipboard } from '@/hooks/useCopyToClipboard'
import { useTranslation } from '@/i18n/useTranslation'
import { stopMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'

type CopyEmailButtonProps = {
  email: string
}

export function CopyEmailButton({ email }: CopyEmailButtonProps) {
  const { t } = useTranslation()
  const reduceMotion = useReducedMotion()
  const { status, copy, copies, returned } = useCopyToClipboard(email)
  const copied = status === 'copied'
  const message = { idle: '', copied: t('contact.email.copied'), error: t('contact.email.copyError') }[status]

  return (
    <>
      <button
        type="button"
        onClick={copy}
        data-sound="none" // o som vem quando a cópia dá certo
        className={cn(
          'mt-4 flex h-14 w-full items-center justify-center gap-2 border border-accent text-label lift-pixel md:w-60',
          copied ? 'text-accent' : 'bg-accent text-bg',
          returned && 'motion-safe:animate-fundo',
        )}
      >
        {/* key: cada troca (e cada nova cópia) recria o rótulo e a animação recomeça */}
        <span
          key={`${status}-${copies}`}
          className={cn('flex items-center gap-2', copied && 'motion-safe:animate-copiado', returned && 'motion-safe:animate-troca')}
        >
          {copied ? t('contact.email.copied') : t('contact.email.copy')}
          {copied && (
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 fill-none stroke-current stroke-2">
              {/* Check desenhado em 4 passos; com movimento reduzido já aparece pronto */}
              <m.path
                d="M4 12l5 5L20 6"
                initial={reduceMotion ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.3, ease: stopMotion }}
              />
            </svg>
          )}
        </span>
      </button>
      <span role="status" className={status === 'error' ? 'mt-2 block text-caption text-balance text-text md:max-w-60' : 'sr-only'}>
        {message}
      </span>
    </>
  )
}
