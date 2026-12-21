import { useRef, useEffect, useCallback } from "react"
import type { KeyboardEvent as ReactKeyboardEvent, MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent } from "react"
import { padColorClass, setDragOffset, clearDragOffset } from "../src/padStyles"

let dragSourceIndex: number | null = null
let dragStartX = 0
let dragStartY = 0
let isDragging = false
const DRAG_THRESHOLD = 5

// `includeSource` also clears the pad being dragged; pointer-move keeps it.
function clearDragClasses(includeSource = true): void {
  const selector = includeSource ? "button.dragging, button.drag-over" : "button.drag-over"
  document.querySelectorAll(selector).forEach(el => el.classList.remove("dragging", "drag-over"))
}

export interface PadProps {
  id: number
  color: string
  on: boolean
  toggle: (id: number) => void
  sound: string
  volume: number
  isCustom: boolean
  label: string
  description: string
  onDelete: (id: number) => void
  index: number
  onReorder: (fromIndex: number, toIndex: number) => void
}

export default function Pad({id, color, on, toggle, sound, volume, isCustom, label, description, onDelete, index, onReorder}: PadProps) {
  const audioRef = useRef<HTMLAudioElement>(null)

  const playSound = useCallback(() => {
    const audio = audioRef.current
    if (!audio) return
    // preload="none" keeps sound files off the page load; fetch on first play.
    if (audio.readyState === 0) audio.load()
    audio.currentTime = 0
    audio.play().catch(err => console.error("Playback error:", err))
  }, [])

  const stopSound = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
    }
  }, [])

  useEffect(() => {
    if (audioRef.current) {
      if (on) {
        playSound()
      } else {
        stopSound()
      }
    }
  }, [on, playSound, stopSound])

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume ?? 1
    }
  }, [volume])

  const handlePadClick = () => {
    if (isDragging) return
    toggle(id)
  }

  const handlePadKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (!isCustom || !e.ctrlKey || e.altKey || e.metaKey) return
    if (e.key === "ArrowLeft") {
      e.preventDefault()
      onReorder(index, index - 1)
    } else if (e.key === "ArrowRight") {
      e.preventDefault()
      onReorder(index, index + 1)
    }
  }

  const handleDelete = (e: ReactMouseEvent<HTMLButtonElement>) => {
    e.stopPropagation()
    if (on) {
      toggle(id)
    }
    onDelete(id)
  }

  const handlePointerDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (!isCustom || e.button !== 0) return
    dragSourceIndex = index
    dragStartX = e.clientX
    dragStartY = e.clientY
    isDragging = false
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const handlePointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (dragSourceIndex === null || dragSourceIndex !== index) return
    const dx = e.clientX - dragStartX
    const dy = e.clientY - dragStartY
    if (!isDragging && (Math.abs(dx) > DRAG_THRESHOLD || Math.abs(dy) > DRAG_THRESHOLD)) {
      isDragging = true
      e.currentTarget.classList.add("dragging")
    }
    if (!isDragging) return
    e.preventDefault()
    setDragOffset(dx, dy)
    const element = document.elementFromPoint(e.clientX, e.clientY)
    const button = element?.closest<HTMLButtonElement>("button[data-index]")
    clearDragClasses(false)
    if (button) {
      const targetIndex = Number(button.dataset.index)
      if (!Number.isNaN(targetIndex) && targetIndex !== dragSourceIndex) {
        button.classList.add("drag-over")
      }
    }
  }

  const handlePointerUp = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const sourceIndex = dragSourceIndex
    if (sourceIndex === null || sourceIndex !== index) return
    clearDragClasses()
    clearDragOffset()

    if (isDragging) {
      const element = document.elementFromPoint(e.clientX, e.clientY)
      const button = element?.closest<HTMLButtonElement>("button[data-index]")
      if (button) {
        const toIndex = Number(button.dataset.index)
        if (!Number.isNaN(toIndex) && toIndex !== sourceIndex) {
          onReorder(sourceIndex, toIndex)
        }
      }
    }

    try {
      e.currentTarget.releasePointerCapture(e.pointerId)
    } catch {
      // Capture may already have been released by the browser.
    }

    dragSourceIndex = null
    setTimeout(() => { isDragging = false }, 0)
  }

  const handlePointerCancel = () => {
    if (dragSourceIndex === null || dragSourceIndex !== index) return
    clearDragClasses()
    clearDragOffset()
    dragSourceIndex = null
    isDragging = false
  }

  const accessibleName = label || `Pad ${id}`
  const descriptionId = `pad-desc-${id}`
  const className = [
    "pad-btn",
    isCustom ? "pad-btn--custom" : "",
    padColorClass(color),
    on ? "on" : ""
  ].filter(Boolean).join(" ")

  return (
    <>
      <audio ref={audioRef} src={sound} preload="none" />
      <div className="pad-wrapper">
        <button
          type="button"
          className={className}
          onClick={handlePadClick}
          onKeyDown={isCustom ? handlePadKeyDown : undefined}
          data-key={id}
          data-index={index}
          title={label || ""}
          aria-label={accessibleName}
          aria-describedby={description ? descriptionId : undefined}
          aria-pressed={on}
          onPointerDown={isCustom ? handlePointerDown : undefined}
          onPointerMove={isCustom ? handlePointerMove : undefined}
          onPointerUp={isCustom ? handlePointerUp : undefined}
          onPointerCancel={isCustom ? handlePointerCancel : undefined}
        >
          {label && <span className="pad-label" draggable={false}>{label}</span>}
        </button>
        {description && <span id={descriptionId} className="sr-only">{description}</span>}
        {isCustom && (
          <button
            type="button"
            className="delete-btn"
            onClick={handleDelete}
            title="Delete pad"
            aria-label={label ? `Delete ${label}` : "Delete pad"}
            draggable={false}
          >
            &times;
          </button>
        )}
      </div>
    </>
  )
}