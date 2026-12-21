import padsData from "./pads"
import { useState, useEffect, useCallback, useMemo, useRef } from "react"
import type { ChangeEvent } from "react"
import Pad from "../components/Pad"
import AddPad, { MAX_DESCRIPTION_LENGTH } from "../components/AddPad"
import type { CustomPad, NewPadInput, Pad as PadItem } from "./types"

const VOLUME_STEP = 0.05
const INITIAL_VOLUME = 0.5
const STORAGE_KEY = "sound-pads-custom"
const MAX_LABEL_LENGTH = 100
const MAX_KEY_LENGTH = 1
// A base64 data URL is about 4/3 of the file size, plus a short header.
// Older versions accepted 4 MB files, so keep that limit for loading.
const MAX_STORED_FILE_SIZE = 4 * 1024 * 1024
const MAX_SOUND_LENGTH = Math.ceil(MAX_STORED_FILE_SIZE * 4 / 3) + 1024
const COLOR_RE = /^#[0-9a-fA-F]{3,8}$/
// Allowed formats from the Add Pad file input: MP3, WAV, OGG, FLAC, AAC, M4A, WebM.
const SOUND_DATA_RE = /^data:audio\/(mpeg|mp3|wav|ogg|flac|aac|mp4|webm);base64,/
const CUSTOM_PAD_KEYS = new Set(["id", "color", "key", "label", "description", "sound", "on", "isCustom"])

function isCustomPad(value: unknown): value is CustomPad {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false
  const pad = value as Record<string, unknown>
  if (Object.keys(pad).some(k => !CUSTOM_PAD_KEYS.has(k))) return false
  if (typeof pad.id !== "number" || !Number.isFinite(pad.id)) return false
  if (typeof pad.color !== "string" || !COLOR_RE.test(pad.color)) return false
  if (typeof pad.on !== "boolean") return false
  if (pad.isCustom !== true) return false
  if (typeof pad.label !== "string" || pad.label.length > MAX_LABEL_LENGTH) return false
  // Older saved pads have no description; accept them without one.
  if (pad.description !== undefined && (typeof pad.description !== "string" || pad.description.length > MAX_DESCRIPTION_LENGTH)) return false
  if (pad.key !== null && (typeof pad.key !== "string" || pad.key.length > MAX_KEY_LENGTH)) return false
  if (typeof pad.sound !== "string" || pad.sound.length > MAX_SOUND_LENGTH) return false
  if (!SOUND_DATA_RE.test(pad.sound)) return false
  return true
}

function loadCustomPads(): CustomPad[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(isCustomPad)
  } catch {
    return []
  }
}

export default function App() {
  const [customPads, setCustomPads] = useState<CustomPad[]>(loadCustomPads)
  const [padsState, setPadsState] = useState<PadItem[]>(padsData)
  const [volume, setVolume] = useState<number>(INITIAL_VOLUME)
  const [showAddPad, setShowAddPad] = useState<boolean>(false)
  const [storageError, setStorageError] = useState<string>("")
  const [reorderMessage, setReorderMessage] = useState<string>("")
  const addPadToggleRef = useRef<HTMLButtonElement>(null)

  function saveCustomPads(next: CustomPad[]): boolean {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      setStorageError("")
      return true
    } catch {
      setStorageError("Storage full\u2014delete some custom pads or use smaller files")
      return false
    }
  }

  const pads = useMemo<PadItem[]>(() => [...padsState, ...customPads], [padsState, customPads])

  const allKeys = pads.map(p => p.key).filter((k): k is string => Boolean(k))
  const allColors = pads.map(p => p.color).filter(Boolean)

  const toggle = useCallback((id: number) => {
    if (customPads.some(p => p.id === id)) {
      const next = customPads.map(pad =>
        pad.id === id ? { ...pad, on: !pad.on } : pad
      )
      if (saveCustomPads(next)) setCustomPads(next)
      return
    }
    setPadsState(prev => prev.map(pad =>
      pad.id === id ? { ...pad, on: !pad.on } : pad
    ))
  }, [customPads])

  const handleVolumeChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value)
    if (!isNaN(val)) {
      setVolume(val)
    }
  }, [])

  const addPad = useCallback(({ label, description, color, key, soundDataUrl }: NewPadInput): boolean => {
    // The random part keeps ids unique when two pads are added in one millisecond.
    const id = Date.now() + Math.random()
    const newPad: CustomPad = {
      id,
      color,
      key: key || null,
      label,
      description,
      sound: soundDataUrl,
      on: false,
      isCustom: true
    }
    const next = [...customPads, newPad]
    if (!saveCustomPads(next)) return false
    setCustomPads(next)
    return true
  }, [customPads])

  const deletePad = useCallback((id: number) => {
    const next = customPads.filter(p => p.id !== id)
    if (saveCustomPads(next)) setCustomPads(next)
  }, [customPads])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (target && (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)) {
        return
      }

      if (!e.ctrlKey && !e.altKey && !e.metaKey) {
        if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
          e.preventDefault()
          setVolume(v => Math.max(0, v - VOLUME_STEP))
        } else if (e.key === "ArrowRight" || e.key === "ArrowUp") {
          e.preventDefault()
          setVolume(v => Math.min(1, v + VOLUME_STEP))
        }

        const matched = pads.find(p => p.key && p.key.toLowerCase() === e.key.toLowerCase())
        if (matched) {
          e.preventDefault()
          toggle(matched.id)
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [toggle, pads])

  const reorderPads = useCallback((fromIndex: number, toIndex: number) => {
    const customStart = fromIndex - padsState.length
    const customEnd = toIndex - padsState.length
    if (customStart < 0 || customEnd < 0) return
    const next = [...customPads]
    const [moved] = next.splice(customStart, 1)
    if (!moved) return
    next.splice(customEnd, 0, moved)
    if (saveCustomPads(next)) {
      setCustomPads(next)
      setReorderMessage(`Moved ${moved.label || "pad"} to position ${customEnd + 1} of ${next.length}`)
    }
  }, [customPads, padsState.length])

  const buttonElements = pads.map((pad, i) =>
    <Pad
      key={pad.id}
      id={pad.id}
      color={pad.color}
      on={pad.on}
      toggle={toggle}
      sound={pad.sound}
      volume={volume}
      isCustom={pad.isCustom || false}
      label={pad.label || ""}
      description={pad.description || ""}
      onDelete={deletePad}
      index={i}
      onReorder={reorderPads}
    />
  )

  return (
    <>
      {/* Focus the grid directly, so it does not depend on the browser's hash-link behaviour. */}
      <a
        className="skip-link"
        href="#pads"
        onClick={() => document.getElementById("pads")?.focus()}
      >
        Skip to pads
      </a>
      <main>
        <h1 className="app-title">Sound Pads</h1>
        <div className="volume-container">
          <label htmlFor="volume-slider">Volume:</label>
          <input
            id="volume-slider"
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            aria-valuetext={`${Math.round(volume * 100)}%`}
            onChange={handleVolumeChange}
          />
          <span>{Math.round(volume * 100)}%</span>
        </div>
        <div className="pad-container" id="pads" tabIndex={-1}>
          {buttonElements}
          <button
            type="button"
            ref={addPadToggleRef}
            // Closing removes the form, so move focus back here first.
            onClick={() => {
              if (showAddPad) addPadToggleRef.current?.focus()
              setShowAddPad(prev => !prev)
            }}
            className="add-pad-toggle-btn"
            aria-label={showAddPad ? "Close add sound pad form" : "Add sound pad"}
            aria-expanded={showAddPad}
            aria-controls="add-pad-form"
          >
            {showAddPad ? "\u2212" : "+"}
          </button>
          {showAddPad && <AddPad onAdd={addPad} existingKeys={allKeys} existingColors={allColors} />}
        </div>
        {storageError && <p className="key-warning storage-error" role="alert">{storageError}</p>}
        <p className="sr-only" role="status">{reorderMessage}</p>
      </main>
    </>
  )
}