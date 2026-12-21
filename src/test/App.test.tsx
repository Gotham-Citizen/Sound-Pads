import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import App from '../App'

const STORAGE_KEY = 'sound-pads-custom'

function customPad(id: number, label: string) {
  return { id, color: '#123456', key: null, label, sound: 'data:audio/mp3;base64,AA', on: false, isCustom: true }
}

function dragPad(from: HTMLElement, to: HTMLElement) {
  document.elementFromPoint = vi.fn(() => to)
  fireEvent.pointerDown(from, { button: 0, pointerId: 1, clientX: 100, clientY: 100 })
  fireEvent.pointerMove(from, { pointerId: 1, clientX: 160, clientY: 160 })
  fireEvent.pointerUp(from, { pointerId: 1, clientX: 160, clientY: 160 })
}

describe('App', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders the default pads and the volume value', () => {
    render(<App />)
    // 8 default pads plus the add-pad toggle button.
    expect(screen.getAllByRole('button')).toHaveLength(9)
    expect(screen.getByText('50%')).toBeInTheDocument()
  })

  it('moves focus to the pad grid with the Skip to pads link', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('link', { name: 'Skip to pads' }))
    expect(document.getElementById('pads')).toHaveFocus()
  })

  it('toggles a pad with its keyboard shortcut', () => {
    render(<App />)
    const pads = screen.getAllByRole('button').filter(b => b.dataset.key)
    expect(pads[0]).not.toHaveClass('on')
    fireEvent.keyDown(window, { key: '1' })
    expect(pads[0]).toHaveClass('on')
  })

  it('changes volume with arrow keys and clamps to 0..1', () => {
    render(<App />)
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(screen.getByText('55%')).toBeInTheDocument()
    for (let i = 0; i < 20; i++) fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(screen.getByText('0%')).toBeInTheDocument()
  })

  it('ignores shortcuts while typing in an input', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Add sound pad' }))
    const input = screen.getByPlaceholderText('Sound name')
    fireEvent.keyDown(input, { key: '1' })
    const pads = screen.getAllByRole('button').filter(b => b.dataset.key)
    expect(pads[0]).not.toHaveClass('on')
  })

  it('returns focus to the toggle button when the form closes', () => {
    render(<App />)
    const toggle = screen.getByRole('button', { name: 'Add sound pad' })
    fireEvent.click(toggle)
    expect(screen.getByPlaceholderText('Sound name')).toHaveFocus()
    fireEvent.click(screen.getByRole('button', { name: 'Close add sound pad form' }))
    expect(toggle).toHaveFocus()
  })

  it('opens the add-pad form with the toggle button', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Add sound pad' }))
    expect(screen.getByText('Add Sound Pad')).toBeInTheDocument()
  })

  it('loads custom pads from localStorage and persists toggles', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        { id: 99, color: '#123456', key: null, label: 'Custom', sound: 'data:audio/mp3;base64,AA', on: false, isCustom: true },
      ])
    )
    render(<App />)
    const pad = screen.getByTitle('Custom')
    fireEvent.click(pad)
    expect(pad).toHaveClass('on')
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY)!)
    expect(stored[0].on).toBe(true)
  })

  it('deletes a custom pad and updates storage', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        { id: 99, color: '#123456', key: null, label: 'Custom', sound: 'data:audio/mp3;base64,AA', on: false, isCustom: true },
      ])
    )
    render(<App />)
    fireEvent.click(screen.getByTitle('Delete pad'))
    expect(screen.queryByTitle('Custom')).not.toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual([])
  })

  it('reorders custom pads by dragging one onto another', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([customPad(91, 'First'), customPad(92, 'Second')]))
    render(<App />)

    dragPad(screen.getByTitle('First'), screen.getByTitle('Second'))

    const order = screen.getAllByRole('button')
      .map(b => b.title)
      .filter(t => t === 'First' || t === 'Second')
    expect(order).toEqual(['Second', 'First'])

    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY)!)
    expect(stored.map((p: { label: string }) => p.label)).toEqual(['Second', 'First'])
  })

  it('skips a saved pad with a non-data:audio sound URL and keeps valid pads', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        customPad(91, 'Good'),
        { ...customPad(92, 'External'), sound: 'https://example.com/sound.mp3' },
      ])
    )
    render(<App />)
    expect(screen.getByTitle('Good')).toBeInTheDocument()
    expect(screen.queryByTitle('External')).not.toBeInTheDocument()
  })

  it('skips a saved pad with a disallowed audio type and keeps valid pads', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        customPad(91, 'Good'),
        { ...customPad(92, 'Bad Type'), sound: 'data:audio/svg+xml;base64,AA' },
      ])
    )
    render(<App />)
    expect(screen.getByTitle('Good')).toBeInTheDocument()
    expect(screen.queryByTitle('Bad Type')).not.toBeInTheDocument()
  })

  it('skips a saved pad with an over-long label or sound and keeps valid pads', () => {
    // A sound over the length limit also exceeds jsdom's storage quota,
    // so return the stored value directly from getItem.
    const stored = JSON.stringify([
      customPad(91, 'Good'),
      { ...customPad(92, 'Long Label'), label: 'x'.repeat(101) },
      { ...customPad(93, 'Long Sound'), sound: 'data:audio/mp3;base64,' + 'A'.repeat(6 * 1024 * 1024) },
    ])
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation((key: string) =>
      key === STORAGE_KEY ? stored : null
    )
    render(<App />)
    expect(screen.getByTitle('Good')).toBeInTheDocument()
    expect(screen.queryByTitle('Long Label')).not.toBeInTheDocument()
    expect(screen.queryByTitle('Long Sound')).not.toBeInTheDocument()
  })

  it('skips a saved pad with an invalid color and keeps valid pads', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        customPad(91, 'Good'),
        { ...customPad(92, 'Bad Color'), color: 'red' },
      ])
    )
    render(<App />)
    expect(screen.getByTitle('Good')).toBeInTheDocument()
    expect(screen.queryByTitle('Bad Color')).not.toBeInTheDocument()
  })

  it('skips a saved pad with an extra field and keeps valid pads', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        customPad(91, 'Good'),
        { ...customPad(92, 'Extra Field'), injected: 'nope' },
      ])
    )
    render(<App />)
    expect(screen.getByTitle('Good')).toBeInTheDocument()
    expect(screen.queryByTitle('Extra Field')).not.toBeInTheDocument()
  })

  it('reorders custom pads with Ctrl+ArrowRight and Ctrl+ArrowLeft', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([customPad(91, 'First'), customPad(92, 'Second')]))
    render(<App />)

    const first = screen.getByTitle('First')
    fireEvent.keyDown(first, { key: 'ArrowRight', ctrlKey: true })

    const orderAfterRight = screen.getAllByRole('button')
      .map(b => b.title)
      .filter(t => t === 'First' || t === 'Second')
    expect(orderAfterRight).toEqual(['Second', 'First'])
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).map((p: { label: string }) => p.label)).toEqual(['Second', 'First'])
    expect(screen.getByText('50%')).toBeInTheDocument()

    fireEvent.keyDown(screen.getByTitle('First'), { key: 'ArrowLeft', ctrlKey: true })

    const orderAfterLeft = screen.getAllByRole('button')
      .map(b => b.title)
      .filter(t => t === 'First' || t === 'Second')
    expect(orderAfterLeft).toEqual(['First', 'Second'])
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).map((p: { label: string }) => p.label)).toEqual(['First', 'Second'])
  })

  it('announces the new position after a keyboard reorder', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([customPad(91, 'First'), customPad(92, 'Second')]))
    render(<App />)
    fireEvent.keyDown(screen.getByTitle('First'), { key: 'ArrowRight', ctrlKey: true })
    expect(screen.getByRole('status')).toHaveTextContent('Moved First to position 2 of 2')
  })

  it('does not move default pads with Ctrl+Arrow keys', () => {
    const custom = customPad(91, 'First')
    localStorage.setItem(STORAGE_KEY, JSON.stringify([custom]))
    render(<App />)

    const padsBefore = screen.getAllByRole('button').filter(b => b.dataset.key !== undefined)
    const defaultPad = padsBefore[0]
    fireEvent.keyDown(defaultPad, { key: 'ArrowRight', ctrlKey: true })
    fireEvent.keyDown(defaultPad, { key: 'ArrowLeft', ctrlKey: true })

    const padsAfter = screen.getAllByRole('button').filter(b => b.dataset.key !== undefined)
    expect(padsAfter[0]).toBe(defaultPad)
    expect(padsAfter.map(p => p.getAttribute('aria-label'))).toEqual([
      'Pad 1', 'Pad 2', 'Pad 3', 'Pad 4', 'Pad 5', 'Pad 6', 'Pad 7', 'Pad 8', 'First',
    ])
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual([custom])
    expect(screen.getByText('50%')).toBeInTheDocument()
  })

  it('does not move a default pad when it is dragged into the custom pads', () => {
    const custom = customPad(91, 'First')
    localStorage.setItem(STORAGE_KEY, JSON.stringify([custom]))
    render(<App />)

    const pads = screen.getAllByRole('button').filter(b => b.dataset.key !== undefined)
    const defaultPad = pads[0]
    const customPadEl = screen.getByTitle('First')
    dragPad(defaultPad, customPadEl)

    expect(pads[0]).toBe(defaultPad)
    expect(pads[8]).toBe(customPadEl)
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual([custom])
  })

  it('shows an error and keeps the old state when localStorage.setItem throws', async () => {
    const custom = customPad(91, 'First')
    localStorage.setItem(STORAGE_KEY, JSON.stringify([custom]))
    render(<App />)

    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('QuotaExceededError')
    })

    // Let the drag state from earlier tests reset before clicking.
    await new Promise(r => setTimeout(r, 10))
    const pad = screen.getByTitle('First')
    fireEvent.click(pad)

    // React flushes the error state after the click handler finishes.
    await new Promise(r => setTimeout(r, 20))
    expect(screen.getByText(/Storage full/)).toBeInTheDocument()
    expect(pad).not.toHaveClass('on')
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual([custom])
  })
})
