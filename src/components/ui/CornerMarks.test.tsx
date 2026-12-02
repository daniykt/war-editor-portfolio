import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { CornerMarks } from '@/components/ui/CornerMarks'

describe('CornerMarks', () => {
  it('renderiza 4 cantos "+" escondidos dos leitores de tela', () => {
    const { container } = render(<CornerMarks />)
    const marks = container.querySelectorAll('span[aria-hidden="true"]')
    expect(marks).toHaveLength(4)
    marks.forEach((mark) => expect(mark).toHaveTextContent('+'))
  })
})
