import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import axe from 'axe-core'
import App from '../App'

async function violations(container: HTMLElement): Promise<string[]> {
  const results = await axe.run(container, {
    rules: {
      // jsdom has no layout or canvas, so it cannot measure colour contrast.
      // src/test/contrastCss.test.ts checks the colours instead.
      'color-contrast': { enabled: false },
    },
  })
  return results.violations.map(
    v => `${v.id}: ${v.nodes.map(n => n.html).join(' | ')}`
  )
}

describe('accessibility (axe)', () => {
  it('checks the page structure, landmarks and labels on the default page', async () => {
    const { container } = render(<App />)
    expect(await violations(container)).toEqual([])
  })

  it('checks the add-pad form when it is open', async () => {
    const { container } = render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Add sound pad' }))
    expect(screen.getByText('Add Sound Pad')).toBeInTheDocument()
    expect(await violations(container)).toEqual([])
  })

  it('checks a custom pad and the storage error alert', async () => {
    localStorage.setItem(
      'sound-pads-custom',
      JSON.stringify([
        { id: 99, color: '#123456', key: null, label: 'Custom', sound: 'data:audio/mp3;base64,AA', on: false, isCustom: true },
      ])
    )
    const { container } = render(<App />)
    expect(await violations(container)).toEqual([])
  })
})
