import { test, expect, type Page } from '@playwright/test'
import { catalogue } from '../../src/watches/catalogue'
const errors = new WeakMap<Page, string[]>()
test.beforeEach(async ({ page, browserName }) => {
  const issues: string[] = []
  errors.set(page, issues)
  page.on('pageerror', (e) => issues.push(e.message))
  page.on('console', (e) => {
    if (e.type() === 'error') issues.push(e.text())
  })
  const supported = await page.evaluate(
    () => !!document.createElement('canvas').getContext('webgl2'),
  )
  test.skip(!supported && browserName !== 'chromium', 'The installed browser lacks WebGL 2')
  expect(supported).toBe(true)
})
test.afterEach(async ({ page }) => {
  expect(errors.get(page)).toEqual([])
})
async function open(page: Page, hash = '') {
  if (process.env.TEST_STATIC) {
    await page.route('**/seiko-srpd55k1/**', (route) => {
      const url = new URL(route.request().url())
      const path = url.pathname.slice('/seiko-srpd55k1/'.length) || 'index.html'
      return route.fulfill({ path: 'dist/' + path })
    })
  }
  await page.goto('./' + hash)
  await expect(page.locator('#app')).toHaveClass(/ready/)
  await expect(page.locator('#stage')).toBeVisible()
}
async function view(page: Page, name: string) {
  await page.locator('#viewBtn').click()
  await page.locator('[data-view="' + name + '"]').click()
}
async function press(page: Page, id: string, on = true) {
  const button = page.locator('#' + id)
  await button.click()
  await expect(button).toHaveAttribute('aria-pressed', String(on))
}

test('collection, rapid changes, navigation and history', async ({ page }) => {
  await open(page)
  await page.locator('#explore').click()
  await expect(page.locator('#rail button')).toHaveCount(catalogue.length)
  await page.locator('#after').click()
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('#stage')).toHaveAttribute('aria-label', /SSK003K1/)
  await page.locator('#enter').click()
  await expect(page).toHaveURL(/#mechanism-SSK003K1$/)
  await page.goBack()
  await expect(page.locator('#enter')).toBeVisible()
  await page.locator('#toStory').click()
  await expect(page.locator('#chapter')).toBeVisible()
  await page.locator('#toCollection').click()
  await expect(page.locator('#enter')).toBeVisible()
})

for (const m of catalogue) {
  test(m.ref + ' rear view, settings and reversible layers', async ({ page }) => {
    await open(page, '#mechanism-' + m.ref)
    await expect(page.locator('#stage')).toHaveAttribute('aria-label', new RegExp(m.ref))
    await press(page, 'sim', false)
    await view(page, 'rear')
    await expect(page.locator('#app')).toHaveClass(/detail/)
    await view(page, 'remove')
    await expect(page.locator('#remove')).toHaveText('Refit caseback')
    await view(page, 'remove')
    await expect(page.locator('#remove')).toHaveText('Remove caseback')
    await view(page, 'front')
    if (!m.openHeart) {
      await press(page, 'lume')
      await press(page, 'lume', false)
    }
    await press(page, 'xray')
    await press(page, 'explode')
    await expect(page.locator('#distance')).toHaveValue('100')
    await press(page, 'blue')
    await press(page, 'labels')
    await expect(page.locator('.call').first()).toBeVisible()
    await page.locator('.call').first().click()
    await expect(page.locator('#info h2')).not.toBeEmpty()
    await page.locator('#close').click()
    await page.locator('#reset').click()
    await expect(page.locator('#distance')).toHaveValue('0')
    await expect(page.locator('#blue')).toHaveAttribute('aria-pressed', 'false')
    await press(page, 'slow')
    await expect(page.locator('#sim')).toHaveAttribute('aria-pressed', 'true')
  })
}

test('touch layout, responsive controls and tour interruption', async ({ browser }) => {
  const page = await browser.newPage({
    hasTouch: true,
    viewport: { width: 390, height: 844 },
    reducedMotion: 'reduce',
    baseURL: test.info().project.use.baseURL,
  })
  const issues: string[] = []
  page.on('pageerror', (e) => issues.push(e.message))
  try {
    await open(page, '#SPB121J1')
    const stage = page.locator('#stage')
    const viewportState = () =>
      stage.evaluate((canvas: HTMLCanvasElement) => ({
        scroll: window.scrollY,
        buffer: [canvas.width, canvas.height],
      }))
    // Browser chrome changes the height without rotating the screen. The collection
    // must stay on the same chapter, and the new drawing buffer must settle.
    const initial = await viewportState()
    await page.setViewportSize({ width: 390, height: 756 })
    await expect.poll(async () => (await viewportState()).buffer).not.toEqual(initial.buffer)
    expect((await viewportState()).scroll).toBe(initial.scroll)
    const thumb = page.locator('#rail button[aria-pressed="true"] canvas')
    await expect(thumb).toHaveAttribute('data-ready', 'true')
    expect(
      await thumb.evaluate((canvas: HTMLCanvasElement) =>
        canvas
          .getContext('2d')!
          .getImageData(0, 0, canvas.width, canvas.height)
          .data.some((channel, index) => index % 4 === 3 && channel > 0),
      ),
    ).toBe(true)
    // Entering the lab changes the camera framing, so watch for accidental
    // reallocation even if the canvas's width and height values stay equal.
    await stage.evaluate((canvas) => {
      new MutationObserver(() => (canvas.dataset.bufferResized = 'true')).observe(canvas, {
        attributes: true,
        attributeFilter: ['width', 'height'],
      })
    })
    await page.locator('#enter').tap()
    await press(page, 'auto')
    await stage.tap({ position: { x: 30, y: 332 } })
    await expect(page.locator('#auto')).toHaveAttribute('aria-pressed', 'false')
    expect(await stage.getAttribute('data-buffer-resized')).toBeNull()
    for (const [width, height] of [
      [390, 844],
      [844, 390],
      [820, 1180],
      [1180, 820],
    ]) {
      await page.setViewportSize({ width, height })
      await expect(page.locator('#reset')).toBeInViewport()
      const overlaps = await page.locator('#foot button').evaluateAll((nodes) => {
        const buttons = nodes
          .map((n) => n.getBoundingClientRect())
          .filter((b) => b.width && b.height)
        return buttons.some((a, i) =>
          buttons
            .slice(i + 1)
            .some(
              (b) =>
                a.left < b.right - 1 &&
                a.right > b.left + 1 &&
                a.top < b.bottom - 1 &&
                a.bottom > b.top + 1,
            ),
        )
      })
      expect(overlaps).toBe(false)
    }
    expect(issues).toEqual([])
  } finally {
    await page.close()
  }
})
