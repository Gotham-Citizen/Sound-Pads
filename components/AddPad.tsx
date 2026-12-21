import { useState, useMemo, useRef, useEffect } from "react"
import type { ChangeEvent, FormEvent } from "react"
import type { NewPadInput } from "../src/types"

// 3 MB fits in browser localStorage after base64 growth (~4.2 million chars).
export const MAX_FILE_MB = 3
export const MAX_FILE_SIZE = MAX_FILE_MB * 1024 * 1024
export const MAX_DESCRIPTION_LENGTH = 200

function getRandomUnusedColor(existingColors: string[]): string {
  const used = new Set(existingColors.map(c => c.toLowerCase()))
  for (let i = 0; i < 20; i++) {
    const r = Math.floor(Math.random() * 256)
    const g = Math.floor(Math.random() * 256)
    const b = Math.floor(Math.random() * 256)
    const hex = "#" + [r, g, b].map(x => x.toString(16).padStart(2, "0")).join("")
    if (!used.has(hex.toLowerCase())) {
      return hex
    }
  }
  return "#CCCCCC"
}

export interface AddPadProps {
  onAdd: (pad: NewPadInput) => boolean
  existingKeys: string[]
  existingColors: string[]
}

export default function AddPad({ onAdd, existingKeys, existingColors }: AddPadProps) {
  const [label, setLabel] = useState<string>("")
  const [description, setDescription] = useState<string>("")
  const [color, setColor] = useState<string>(() => getRandomUnusedColor(existingColors))
  const [key, setKey] = useState<string>("")
  const [file, setFile] = useState<File | null>(null)
  const [keyWarning, setKeyWarning] = useState<string>("")
  const [fileWarning, setFileWarning] = useState<string>("")
  const labelInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    labelInputRef.current?.focus()
  }, [])

  const normalizedExistingColors = useMemo(() => existingColors.map(c => c.toLowerCase()), [existingColors])

  const colorIsDuplicate = normalizedExistingColors.includes(color.toLowerCase())
  const colorWarning = colorIsDuplicate ? "This color is already used" : ""

  const handleKeyChange = (e: ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.slice(-1)
    setKey(val)
    if (val && existingKeys.some(k => k.toLowerCase() === val.toLowerCase())) {
      setKeyWarning("This key is already assigned")
    } else {
      setKeyWarning("")
    }
  }

  const handleColorChange = (e: ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    setColor(val)
  }

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] || null
    setFile(f)
    if (f && f.size > MAX_FILE_SIZE) {
      setFileWarning(`File exceeds ${MAX_FILE_MB}MB limit`)
    } else {
      setFileWarning("")
    }
  }

  const canSubmit = Boolean(label.trim() && description.trim() && file && !keyWarning && !colorWarning && !fileWarning)

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!canSubmit || !file) return

    const form = e.currentTarget
    const reader = new FileReader()
    reader.onloadend = () => {
      if (reader.error || typeof reader.result !== "string") {
        setFileWarning("Failed to read file")
        return
      }
      const ok = onAdd({
        label: label.trim(),
        description: description.trim(),
        color,
        key: key || null,
        soundDataUrl: reader.result
      })
      if (ok) {
        setLabel("")
        setDescription("")
        setColor(getRandomUnusedColor(existingColors))
        setKey("")
        setFile(null)
        setKeyWarning("")
        setFileWarning("")
        form.reset()
      }
    }
    reader.readAsDataURL(file)
  }

  return (
    <form id="add-pad-form" className="add-pad-form" onSubmit={handleSubmit}>
      <h2>Add Sound Pad</h2>
      <div className="form-row">
        <label htmlFor="add-pad-name">Name:</label>
        <input
          id="add-pad-name"
          type="text"
          ref={labelInputRef}
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="Sound name"
          required
        />
      </div>
      <div className="form-row">
        <label htmlFor="add-pad-description">Description:</label>
        <input
          id="add-pad-description"
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="What does the sound contain?"
          maxLength={MAX_DESCRIPTION_LENGTH}
          required
        />
      </div>
      <div className="form-row">
        <label htmlFor="add-pad-color">Color:</label>
        <input
          id="add-pad-color"
          type="color"
          value={color}
          onChange={handleColorChange}
          className={colorWarning ? "key-input-warn" : ""}
          aria-invalid={Boolean(colorWarning)}
          aria-describedby={colorWarning ? "add-pad-color-warning" : undefined}
        />
        {colorWarning && <span id="add-pad-color-warning" className="key-warning" role="alert">{colorWarning}</span>}
      </div>
      <div className="form-row">
        <label htmlFor="add-pad-key">Key:</label>
        <input
          id="add-pad-key"
          type="text"
          value={key}
          onChange={handleKeyChange}
          placeholder="e.g. q"
          maxLength={1}
          className={keyWarning ? "key-input-warn" : ""}
          aria-invalid={Boolean(keyWarning)}
          aria-describedby={keyWarning ? "add-pad-key-warning" : undefined}
        />
        {keyWarning && <span id="add-pad-key-warning" className="key-warning" role="alert">{keyWarning}</span>}
      </div>
      <div className="form-row">
        <label htmlFor="add-pad-file">Sound:</label>
        <input
          id="add-pad-file"
          type="file"
          accept=".mp3,.wav,.ogg,.flac,.aac,.m4a,.webm,audio/mpeg,audio/wav,audio/ogg,audio/flac,audio/aac,audio/mp4,audio/webm"
          onChange={handleFileChange}
          className={fileWarning ? "key-input-warn" : ""}
          aria-invalid={Boolean(fileWarning)}
          aria-describedby={fileWarning ? "add-pad-file-warning" : undefined}
          required
        />
        {fileWarning && <span id="add-pad-file-warning" className="key-warning" role="alert">{fileWarning}</span>}
      </div>
      <button type="submit" className="add-btn" disabled={!canSubmit}>Add Pad</button>
    </form>
  )
}