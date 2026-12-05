import { useRef, useEffect, useCallback } from "react"
import type { CSSProperties, MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent } from "react"

let dragSourceIndex: number | null = null
let dragStartX = 0
let dragStartY = 0
let isDragging = false
const DRAG_THRESHOLD = 5

export interface PadProps {
  id: number
  color: string
  on: boolean
  toggle: (id: number) => void
  sound: string
  volume: number
  isCustom: boolean
  label: string
  onDelete: (id: number) => void
  index: number
  onReorder: (fromIndex: number, toIndex: number) => void
}

export default function Pad({id, color, on, toggle, sound, volume, isCustom, label, onDelete, index, onReorder}: PadProps) {
  const audioRef = useRef<HTMLAudioElement>(null)

  const playSound = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0
      audioRef.current.play().catch(err => console.error("Playback error:", err))
    }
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

  const handleDelete = (e: ReactMouseEvent<HTMLSpanElement>) => {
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
      e.currentTarget.style.pointerEvents = "none"
      e.currentTarget.classList.add("dragging")
    }
    if (!isDragging) return
    e.preventDefault()
    e.currentTarget.style.transform = `translate(${dx}px, ${dy}px) scale(1.1)`
    e.currentTarget.style.zIndex = "1000"
    const element = document.elementFromPoint(e.clientX, e.clientY)
    const button = element?.closest<HTMLButtonElement>("button[data-index]")
    document.querySelectorAll("button.drag-over").forEach(el => el.classList.remove("drag-over"))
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
    document.querySelectorAll("button.dragging, button.drag-over").forEach(el => el.classList.remove("dragging", "drag-over"))
    e.currentTarget.style.transform = ""
    e.currentTarget.style.zIndex = ""
    e.currentTarget.style.pointerEvents = ""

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

  const handlePointerCancel = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (dragSourceIndex === null || dragSourceIndex !== index) return
    document.querySelectorAll("button.dragging, button.drag-over").forEach(el => el.classList.remove("dragging", "drag-over"))
    e.currentTarget.style.transform = ""
    e.currentTarget.style.zIndex = ""
    e.currentTarget.style.pointerEvents = ""
    dragSourceIndex = null
    isDragging = false
  }

  const styles: CSSProperties = {
    backgroundColor: color,
    touchAction: isCustom ? "none" : undefined,
    cursor: isCustom ? "grab" : undefined
  }

  return (
    <>
      <audio ref={audioRef} src={sound} preload="auto" />
      <button
        key={id}
        className={on ? "on" : ""}
        style={styles}
        onClick={handlePadClick}
        data-key={id}
        data-index={index}
        title={label || ""}
        onPointerDown={isCustom ? handlePointerDown : undefined}
        onPointerMove={isCustom ? handlePointerMove : undefined}
        onPointerUp={isCustom ? handlePointerUp : undefined}
        onPointerCancel={isCustom ? handlePointerCancel : undefined}
      >
        {label && <span className="pad-label" draggable={false}>{label}</span>}
        {isCustom && <span className="delete-btn" onClick={handleDelete} onPointerDown={e => e.stopPropagation()} title="Delete pad" draggable={false}>&times;</span>}
      </button>
    </>
  )
}
