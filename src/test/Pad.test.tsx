import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import Pad from '../../components/Pad'
import type { PadProps } from '../../components/Pad'

function renderPad(overrides: Partial<PadProps> = {}) {
  const props: PadProps = {
    id: 1,
    color: '#F18D8B',
    on: false,
    toggle: vi.fn(),
    sound: '/sound.mp3',
    volume: 0.5,
    isCustom: false,
    label: '',
    description: '',
    onDelete: vi.fn(),
    index: 0,
    onReorder: vi.fn(),
    ...overrides,
  }
  render(<Pad {...props} />)
  return props
}

describe('Pad', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('calls toggle with the pad id on click', () => {
    const props = renderPad()
    fireEvent.click(screen.getByRole('button'))
    expect(props.toggle).toHaveBeenCalledWith(1)
  })

  it('has the "on" class when active', () => {
    renderPad({ on: true })
    expect(screen.getByRole('button')).toHaveClass('on')
  })

  it('shows the label when given', () => {
    renderPad({ label: 'Air horn' })
    expect(screen.getByText('Air horn')).toBeInTheDocument()
  })

  it('links the description to the pad button for screen readers', () => {
    renderPad({ label: 'Air horn', description: 'A loud air horn blast' })
    const padButton = screen.getByRole('button', { name: 'Air horn' })
    const descId = padButton.getAttribute('aria-describedby')
    expect(descId).toBeTruthy()
    expect(document.getElementById(descId!)).toHaveTextContent('A loud air horn blast')
  })

  it('has no description reference when there is no description', () => {
    renderPad({ label: 'Air horn' })
    expect(screen.getByRole('button', { name: 'Air horn' })).not.toHaveAttribute('aria-describedby')
  })

  it('applies the color with a class and sets audio volume', () => {
    renderPad({ color: '#64ED98', volume: 0.25 })
    const button = screen.getByRole('button')
    expect(button).toHaveClass('pad-color-64ed98')
    expect(button).not.toHaveAttribute('style')
    const audio = document.querySelector('audio') as HTMLAudioElement
    expect(audio.volume).toBe(0.25)
  })

  it('shows a delete control only for custom pads', () => {
    renderPad({ isCustom: false })
    expect(screen.queryByTitle('Delete pad')).not.toBeInTheDocument()
  })

  it('calls onDelete for custom pads and stops the click from toggling', () => {
    const props = renderPad({ isCustom: true, on: false })
    fireEvent.click(screen.getByTitle('Delete pad'))
    expect(props.onDelete).toHaveBeenCalledWith(1)
    expect(props.toggle).not.toHaveBeenCalled()
  })

  it('toggles off before deleting an active custom pad', () => {
    const props = renderPad({ isCustom: true, on: true })
    fireEvent.click(screen.getByTitle('Delete pad'))
    expect(props.toggle).toHaveBeenCalledWith(1)
    expect(props.onDelete).toHaveBeenCalledWith(1)
  })

  it('renders the delete control as a keyboard-reachable button with an accessible name', () => {
    renderPad({ isCustom: true, label: 'Air horn' })
    const padButton = screen.getByRole('button', { name: 'Air horn' })
    const deleteButton = screen.getByRole('button', { name: 'Delete Air horn' })
    expect(deleteButton.tagName).toBe('BUTTON')
    expect(deleteButton).toHaveAttribute('type', 'button')
    expect(padButton.contains(deleteButton)).toBe(false)
    deleteButton.focus()
    expect(deleteButton).toHaveFocus()
  })

  it('uses a fallback delete button name when the custom pad has no label', () => {
    renderPad({ isCustom: true, label: '' })
    const deleteButton = screen.getByRole('button', { name: 'Delete pad' })
    expect(deleteButton.tagName).toBe('BUTTON')
    expect(deleteButton).toHaveAttribute('type', 'button')
  })
})
