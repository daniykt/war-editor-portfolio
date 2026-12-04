import { Check } from 'lucide-react'
import { useCopyToClipboard } from '@/hooks/useCopyToClipboard'
import { useTranslation } from '@/i18n/useTranslation'
import { cn } from '@/lib/utils'

type CopyButtonProps = {
  value: string
  className?: string
}

export function CopyButton({ value, className }: CopyButtonProps) {
  const { t } = useTranslation()
  const { status, copy, copies, returned } = useCopyToClipboard(value)
  const copied = status === 'copied'
  const message = { idle: '', copied: t('contact.copied'), error: t('contact.copyError') }[status]

  return (
    <>
      <button
        type="button"
        onClick={copy}
        data-sound="none" // o som vem quando a cópia dá certo
        aria-label={copied ? undefined : t('contact.copyLabel')}
        className={cn(
          'inline-flex h-11 min-w-20 items-center justify-center gap-1 border px-4 text-label lift-pixel lg:h-9',
          copied
            ? 'border-accent text-accent'
            : 'border-primary/60 text-primary hover:border-primary focus-visible:border-primary',
          className,
        )}
      >
        <span
          key={`${status}-${copies}`}
          className={cn('flex items-center gap-1', copied && 'motion-safe:animate-copiado', returned && 'motion-safe:animate-troca')}
        >
          {copied ? t('contact.copied') : t('contact.copy')}
          {copied && <Check aria-hidden="true" className="size-3" />}
        </span>
      </button>
      <span role="status" className={cn(status === 'error' ? 'basis-full text-caption text-text' : 'sr-only')}>
        {message}
      </span>
    </>
  )
}
