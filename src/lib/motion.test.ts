import { describe, expect, it } from 'vitest'
import { stopMotion } from './motion'

describe('stopMotion', () => {
  it('fica em 0 no progresso 0 (invisível durante o delay do stagger)', () => {
    expect(stopMotion(0)).toBe(0)
  })

  it('avança em 4 degraus de 0.25 e chega ao fim', () => {
    expect(stopMotion(0.1)).toBe(0.25)
    expect(stopMotion(0.3)).toBe(0.5)
    expect(stopMotion(1)).toBe(1)
  })
})
