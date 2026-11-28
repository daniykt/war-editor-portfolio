import edson from '@/assets/testimonials/edson.webp?no-inline'
import eliel from '@/assets/testimonials/eliel.webp?no-inline'
import type { TranslationKey } from '@/i18n/types'

export type Testimonial = {
  id: string
  name: string
  channel: string
  photo: string
  quoteKey: TranslationKey
  recommendationKey: TranslationKey
  subscribersKey: TranslationKey
}

// Conteúdo do site atual. TODO: confirmar inscritos, nome (Eliel) e a tradução em PT antes de publicar
export const testimonials: readonly Testimonial[] = [
  {
    id: 'eliel',
    name: 'Eliel Barcelos',
    channel: 'Aeroporto',
    photo: eliel,
    quoteKey: 'testimonials.eliel.quote',
    recommendationKey: 'testimonials.eliel.recommendation',
    subscribersKey: 'testimonials.eliel.subscribers',
  },
  {
    id: 'edson',
    name: 'Edson',
    channel: 'Matemática com o Edson',
    photo: edson,
    quoteKey: 'testimonials.edson.quote',
    recommendationKey: 'testimonials.edson.recommendation',
    subscribersKey: 'testimonials.edson.subscribers',
  },
]
