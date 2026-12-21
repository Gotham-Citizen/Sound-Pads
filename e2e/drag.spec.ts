import { test, expect } from '@playwright/test'

const STORAGE_KEY = 'sound-pads-custom'

function customPad(id: number, label: string) {
  return { id, color: '#123456', key: null, label, sound: 'data:audio/mp3;base64,AA', on: false, isCustom: true }
}

test('a dragged custom pad follows the pointer and keeps its new order after reload', async ({ page }) => {
  await page.addInitScript(
    // Run on every load, so only seed an empty store; a reload must keep the saved order.
    ([key, value]) => { if (!localStorage.getItem(key)) localStorage.setItem(key, value) },
    [STORAGE_KEY, JSON.stringify([customPad(91, 'First'), customPad(92, 'Second')])] as const
  )
  await page.goto('/Sound-Pads/')

  const first = page.locator('button.pad-btn[title="First"]')
  const second = page.locator('button.pad-btn[title="Second"]')
  const from = (await first.boundingBox())!
  const to = (await second.boundingBox())!
  const startX = from.x + from.width / 2
  const startY = from.y + from.height / 2
  const endX = to.x + to.width / 2
  const endY = to.y + to.height / 2

  await page.mouse.move(startX, startY)
  await page.mouse.down()
  await page.mouse.move(startX + 40, startY, { steps: 5 })

  // The pad is dragged, and the runtime drag rule moves it with the pointer.
  await expect(first).toHaveClass(/dragging/)
  const dragX = await first.evaluate(el => getComputedStyle(el).getPropertyValue('--drag-x').trim())
  expect(dragX).toBe('40px')
  const mid = (await first.boundingBox())!
  expect(Math.abs(mid.x + mid.width / 2 - (startX + 40))).toBeLessThanOrEqual(1)

  await page.mouse.move(endX, endY, { steps: 5 })
  await expect(second).toHaveClass(/drag-over/)
  await page.mouse.up()

  const customOrder = () =>
    page.locator('button.pad-btn[title="First"], button.pad-btn[title="Second"]').evaluateAll(
      els => els.map(el => el.getAttribute('title'))
    )

  await expect(first).not.toHaveClass(/dragging/)
  expect(await customOrder()).toEqual(['Second', 'First'])

  // The new order is saved and survives a reload.
  await page.reload()
  expect(await customOrder()).toEqual(['Second', 'First'])
})
