import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import AddPad from '../../components/AddPad'

function renderAddPad(overrides: Partial<Parameters<typeof AddPad>[0]> = {}) {
  const onAdd = vi.fn().mockReturnValue(true)
  render(
    <AddPad
      onAdd={onAdd}
      existingKeys={['1', '2']}
      existingColors={['#ff0000']}
      {...overrides}
    />
  )
  return { onAdd }
}

function selectFile(file: File) {
  const input = document.querySelector('input[type="file"]') as HTMLInputElement
  fireEvent.change(input, { target: { files: [file] } })
}

describe('AddPad', () => {
  it('focuses the name input on mount', () => {
    renderAddPad()
    expect(screen.getByPlaceholderText('Sound name')).toHaveFocus()
  })

  it('disables submit until name, description and file are given', () => {
    renderAddPad()
    const button = screen.getByRole('button', { name: 'Add Pad' })
    expect(button).toBeDisabled()

    fireEvent.change(screen.getByPlaceholderText('Sound name'), { target: { value: 'Boom' } })
    expect(button).toBeDisabled()

    selectFile(new File(['x'], 'boom.mp3', { type: 'audio/mpeg' }))
    expect(button).toBeDisabled()

    fireEvent.change(screen.getByLabelText('Description:'), { target: { value: 'A loud boom' } })
    expect(button).toBeEnabled()
  })

  it('warns when the key is already assigned', () => {
    renderAddPad()
    fireEvent.change(screen.getByPlaceholderText('e.g. q'), { target: { value: '1' } })
    expect(screen.getByText('This key is already assigned')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Add Pad' })).toBeDisabled()
  })

  it('warns on a duplicate key that differs only by case and stays disabled', () => {
    renderAddPad({ existingKeys: ['q'] })
    fireEvent.change(screen.getByPlaceholderText('Sound name'), { target: { value: 'Boom' } })
    fireEvent.change(screen.getByLabelText('Description:'), { target: { value: 'A loud boom' } })
    selectFile(new File(['x'], 'boom.mp3', { type: 'audio/mpeg' }))
    const button = screen.getByRole('button', { name: 'Add Pad' })
    expect(button).toBeEnabled()

    fireEvent.change(screen.getByPlaceholderText('e.g. q'), { target: { value: 'Q' } })
    expect(screen.getByText('This key is already assigned')).toBeInTheDocument()
    expect(button).toBeDisabled()
  })

  it('keeps only the last typed character', () => {
    renderAddPad()
    const keyInput = screen.getByPlaceholderText('e.g. q') as HTMLInputElement
    fireEvent.change(keyInput, { target: { value: 'abcd' } })
    expect(keyInput.value).toBe('d')
  })

  it('warns when a file is larger than 3MB', () => {
    renderAddPad()
    const big = new File(['x'], 'big.mp3', { type: 'audio/mpeg' })
    Object.defineProperty(big, 'size', { value: 4 * 1024 * 1024 })
    selectFile(big)
    expect(screen.getByText('File exceeds 3MB limit')).toBeInTheDocument()
  })

  it('accepts a file of exactly 3MB', () => {
    renderAddPad()
    const ok = new File(['x'], 'ok.mp3', { type: 'audio/mpeg' })
    Object.defineProperty(ok, 'size', { value: 3 * 1024 * 1024 })
    selectFile(ok)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('warns when the color is already used', () => {
    renderAddPad()
    const colorInput = document.querySelector('input[type="color"]') as HTMLInputElement
    fireEvent.change(colorInput, { target: { value: '#FF0000' } })
    expect(screen.getByText('This color is already used')).toBeInTheDocument()
  })

  it('submits a new pad with the file data URL', async () => {
    const { onAdd } = renderAddPad()
    fireEvent.change(screen.getByPlaceholderText('Sound name'), { target: { value: '  Boom  ' } })
    fireEvent.change(screen.getByLabelText('Description:'), { target: { value: '  A loud boom  ' } })
    fireEvent.change(screen.getByPlaceholderText('e.g. q'), { target: { value: 'q' } })
    selectFile(new File(['hello'], 'boom.mp3', { type: 'audio/mpeg' }))

    // jsdom treats a required file input as invalid even when a file is set,
    // so submit the form directly to bypass native constraint validation.
    fireEvent.submit(document.querySelector('form')!)

    await waitFor(() => expect(onAdd).toHaveBeenCalledTimes(1))
    const arg = onAdd.mock.calls[0][0]
    expect(arg.label).toBe('Boom')
    expect(arg.description).toBe('A loud boom')
    expect(arg.key).toBe('q')
    expect(arg.soundDataUrl).toMatch(/^data:/)
  })
})
