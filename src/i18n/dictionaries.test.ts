import { describe, expect, it } from 'vitest'

import en from '@/i18n/en.json'
import pt from '@/i18n/pt.json'

// Lista cada texto com o caminho completo, ex.: ['footer.madeBy', 'Made by']
function flatten(node: object, prefix = ''): [string, string][] {
  return Object.entries(node).flatMap(([key, value]): [string, string][] => {
    const path = prefix ? `${prefix}.${key}` : key
    return typeof value === 'string' ? [[path, value]] : flatten(value as object, path)
  })
}

const keys = (dictionary: object) => flatten(dictionary).map(([path]) => path).sort()

describe('dicionários', () => {
  it('en e pt têm exatamente as mesmas chaves', () => {
    expect(keys(pt)).toEqual(keys(en))
  })

  it('nenhum texto está vazio', () => {
    const empty = [...flatten(en), ...flatten(pt)].filter(([, text]) => text.trim() === '')
    expect(empty).toEqual([])
  })
})
