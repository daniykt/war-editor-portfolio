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
  const { status, copy } = useCopyToClipboard(value)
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
          'inline-flex h-11 min-w-20 items-center justify-center gap-1 border px-4 text-label lg:h-9',
          copied
            ? 'border-accent text-accent'
            : 'border-primary/60 text-primary hover:border-primary hover:inset-ring-1 hover:inset-ring-primary focus-visible:border-primary focus-visible:inset-ring-1 focus-visible:inset-ring-primary',
          className,
        )}
      >
        {copied ? t('contact.copied') : t('contact.copy')}
        {copied && <Check aria-hidden="true" className="size-3" />}
      </button>
      <span role="status" className={cn(status === 'error' ? 'basis-full text-caption text-text' : 'sr-only')}>
        {message}
      </span>
    </>
  )
}
