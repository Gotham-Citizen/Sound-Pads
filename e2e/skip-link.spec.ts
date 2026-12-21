import { test, expect } from '@playwright/test'

test('Tab reaches the skip link, Enter focuses the pad grid, and the grid shows a focus ring', async ({ page }) => {
  await page.goto('/Sound-Pads/')

  await page.keyboard.press('Tab')
  const link = page.getByRole('link', { name: 'Skip to pads' })
  await expect(link).toBeFocused()

  await page.keyboard.press('Enter')
  const grid = page.locator('#pads')
  await expect(grid).toBeFocused()

  const outline = await grid.evaluate(el => {
    const style = getComputedStyle(el)
    return `${style.outlineStyle} ${style.outlineWidth} ${style.outlineColor}`
  })
  expect(outline).toBe('solid 2px rgb(99, 222, 237)')
})
