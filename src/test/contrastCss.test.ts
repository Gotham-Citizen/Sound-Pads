import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const css = readFileSync(resolve(process.cwd(), 'styles/Index.css'), 'utf8')

// Match a rule that starts a line, so compound selectors that merely contain
// the name (e.g. ".pad-wrapper:has(...) .delete-btn") are not picked up.
function block(selector: string): string {
  const start = css.indexOf(`\n${selector} {`)
  expect(start, `missing rule for ${selector}`).toBeGreaterThan(-1)
  return css.slice(start + 1, css.indexOf('}', start))
}

describe('contrast fixes in styles/Index.css', () => {
  it('keeps a readable placeholder color on the form text inputs', () => {
    const rule = block('.form-row input[type="text"]::placeholder')
    expect(rule).toMatch(/color:\s*rgba\(255,\s*255,\s*255,\s*0\.65\)/)
    expect(rule).toMatch(/opacity:\s*1/)
  })

  it('keeps the add-pad form border at 40% white', () => {
    expect(block('.add-pad-form')).toMatch(/border:\s*1px solid rgba\(255,\s*255,\s*255,\s*0\.4\)/)
  })

  it('keeps the delete button as a plain close icon', () => {
    const rule = block('.delete-btn')
    expect(rule).toMatch(/border:\s*none/)
    expect(rule).toMatch(/background:\s*transparent/)
    expect(rule).toMatch(/color:\s*rgb\(255,\s*255,\s*255\)/)
    expect(rule).toMatch(/text-shadow:[^;]*#1C1917/)
  })

  it('keeps a visible focus ring on the delete button', () => {
    const rule = block('.delete-btn:focus-visible::after')
    expect(rule).toMatch(/outline:\s*2px solid white/)
    expect(rule).toMatch(/box-shadow:\s*0 0 0 2px #1C1917/)
  })

  it('centres a rounded square ring on the ×, not on the 44px target', () => {
    expect(block('.delete-btn:focus-visible')).toMatch(/outline:\s*none/)
    const ring = block('.delete-btn::after')
    expect(ring).toMatch(/width:\s*22px/)
    expect(ring).toMatch(/height:\s*22px/)
    expect(ring).toMatch(/top:\s*7px/)
    expect(ring).toMatch(/right:\s*4\.9px/)
    expect(ring).toMatch(/border-radius:\s*var\(--radius-sm\)/)
  })

  it('shows a focus ring on the pad grid that the skip link focuses', () => {
    const rule = block('#pads:focus')
    expect(rule).toMatch(/outline:\s*2px solid #63DEED/)
    expect(rule).toMatch(/outline-offset:\s*2px/)
  })

  it('keeps the form text input border at 30% white', () => {
    expect(block('.form-row input[type="text"]')).toMatch(/border:\s*1px solid rgba\(255,\s*255,\s*255,\s*0\.3\)/)
  })

  it('shows a duplicate colour on the colour input and keeps its 44px target', () => {
    expect(block('.form-row input[type="color"]')).toMatch(/flex:\s*0 0 44px/)
    const warn = block('.form-row input[type="color"].key-input-warn')
    expect(warn).toMatch(/outline:\s*none/)
    expect(warn).toMatch(/box-shadow:\s*0 0 0 2px #ff6b6b/)
  })

  it('keeps the Add Pad button border at 30% white', () => {
    expect(block('.add-btn')).toMatch(/border:\s*1px solid rgba\(255,\s*255,\s*255,\s*0\.3\)/)
  })
})
