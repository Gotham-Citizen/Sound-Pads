const COLOR_RE = /^#[0-9a-fA-F]{3,8}$/
const FALLBACK_COLOR = "#888888"
// Off pads draw rgba(28, 25, 23, 0.45) over the pad color.
const OFF_OVERLAY = [28, 25, 23]
const OFF_OVERLAY_ALPHA = 0.45

function parseRgb(hex: string): [number, number, number] {
  let h = hex.slice(1)
  if (h.length === 3 || h.length === 4) {
    h = h.slice(0, 3).split("").map(c => c + c).join("")
  } else {
    h = h.slice(0, 6)
  }
  return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)) as [number, number, number]
}

function iconColorForRgb([r, g, b]: [number, number, number]): "#ffffff" | "#000000" {
  const [lr, lg, lb] = [r, g, b].map(c => c / 255).map(v =>
    v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
  )
  const lum = 0.2126 * lr + 0.7152 * lg + 0.0722 * lb
  const whiteContrast = 1.05 / (lum + 0.05)
  const blackContrast = (lum + 0.05) / 0.05
  return whiteContrast >= blackContrast ? "#ffffff" : "#000000"
}

function offStateRgb([r, g, b]: [number, number, number]): [number, number, number] {
  const a = OFF_OVERLAY_ALPHA
  return [0, 1, 2].map(i =>
    Math.round([r, g, b][i] * (1 - a) + OFF_OVERLAY[i] * a)
  ) as [number, number, number]
}

let sheet: CSSStyleSheet | null = null
let sheetsUnavailable = false
let dragRuleIndex: number | null = null
const colorClasses = new Set<string>()

function getSheet(): CSSStyleSheet | null {
  if (sheet) return sheet
  if (sheetsUnavailable || typeof CSSStyleSheet === "undefined") return null
  try {
    if (!("adoptedStyleSheets" in document)) {
      sheetsUnavailable = true
      return null
    }
    const created = new CSSStyleSheet()
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, created]
    sheet = created
    return sheet
  } catch {
    sheetsUnavailable = true
    return null
  }
}

export function padColorClass(color: string): string {
  const safe = COLOR_RE.test(color) ? color.toLowerCase() : FALLBACK_COLOR
  const className = `pad-color-${safe.slice(1)}`
  if (!colorClasses.has(className)) {
    const target = getSheet()
    if (!target) return className
    try {
      const rgb = parseRgb(safe)
      // Insert before the drag rule so dragRuleIndex stays valid.
      const index = dragRuleIndex ?? target.cssRules.length
      target.insertRule(
        `.${className} { --pad-color: ${safe}; --pad-fg: ${iconColorForRgb(rgb)}; --pad-fg-off: ${iconColorForRgb(offStateRgb(rgb))}; }`,
        index
      )
      if (dragRuleIndex !== null) dragRuleIndex++
      colorClasses.add(className)
    } catch {
      // Keep the class name; the base CSS fallback color still applies.
    }
  }
  return className
}

export function setDragOffset(dx: number, dy: number): void {
  const target = getSheet()
  if (!target) return
  try {
    if (dragRuleIndex !== null) {
      target.deleteRule(dragRuleIndex)
      dragRuleIndex = null
    }
    target.insertRule(
      `.pad-btn.dragging { --drag-x: ${Math.round(dx)}px; --drag-y: ${Math.round(dy)}px; }`,
      target.cssRules.length
    )
    dragRuleIndex = target.cssRules.length - 1
  } catch {
    // Ignore stylesheet update failures.
  }
}

export function clearDragOffset(): void {
  if (!sheet || dragRuleIndex === null) return
  try {
    sheet.deleteRule(dragRuleIndex)
  } catch {
    // Ignore stylesheet update failures.
  }
  dragRuleIndex = null
}
