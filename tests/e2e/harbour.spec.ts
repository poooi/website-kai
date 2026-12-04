import { expect, test } from '@playwright/test'

test.describe('home port clock', () => {
  test.use({ timezoneId: 'America/Los_Angeles' })

  test('requests only the local pair and changes both layers at each time boundary', async ({
    page,
  }) => {
    // 12:59 UTC is 04:59 in Los Angeles in December.
    await page.clock.install({ time: new Date('2026-12-02T12:59:00Z') })
    const requested = new Map<string, string>()
    page.on('request', (request) => {
      const path = new URL(request.url()).pathname
      const asset =
        /\/((?:dawn|day|dusk|night)-(?:harbor|secretary))(?:-[\w-]+)?\.webp$/.exec(
          path,
        )
      if (asset?.[1]) requested.set(path, asset[1])
    })
    await page.goto('/zh-Hans')
    const stage = page.locator('.kc-stage')
    const secretary = page.locator('.kc-secretary')
    const clock = page.locator('.kc-clock')
    const expected = new Set<string>()
    async function expectScene(period: string) {
      await expect(stage).toHaveCSS(
        'background-image',
        new RegExp(`/${period}-harbor`),
      )
      await expect(secretary).toHaveAttribute(
        'src',
        new RegExp(`/${period}-secretary`),
      )
      expected.add(`${period}-harbor`)
      expected.add(`${period}-secretary`)
      await expect
        .poll(() => [...requested.values()].sort())
        .toEqual([...expected].sort())
    }
    await expect(clock).toHaveText('12/0204:59')
    await expectScene('night')

    await page.clock.pauseAt(new Date('2026-12-02T12:59:55Z'))
    for (const [advance, time, period] of [
      [5000, '05:00', 'dawn'],
      [3 * 3600_000, '08:00', 'day'],
      [9 * 3600_000, '17:00', 'dusk'],
      [3 * 3600_000, '20:00', 'night'],
    ] as const) {
      await page.clock.fastForward(advance)
      await expect(clock).toHaveText(`12/02${time}`)
      await expectScene(period)
    }
  })

  test('follows local midnight and a system clock change', async ({ page }) => {
    await page.clock.install({ time: new Date('2027-01-01T07:59:00Z') })
    await page.goto('/zh-Hans')
    const clock = page.locator('.kc-clock')
    await expect(clock).toHaveText('12/3123:59')
    const stage = page.locator('.kc-stage')
    const secretary = page.locator('.kc-secretary')
    await expect(stage).toHaveCSS('background-image', /night-harbor/)
    await expect(secretary).toHaveAttribute('src', /night-secretary/)
    const decemberHarbor = await stage.evaluate(
      (el) => getComputedStyle(el).backgroundImage,
    )
    const decemberSecretary = (await secretary.getAttribute('src'))!
    await page.clock.pauseAt(new Date('2027-01-01T07:59:55Z'))
    await page.clock.fastForward(5000)
    await expect(clock).toHaveText('01/0100:00')
    await expect(stage).not.toHaveCSS('background-image', decemberHarbor)
    await expect(secretary).not.toHaveAttribute('src', decemberSecretary)
    await expect(stage).toHaveCSS('background-image', /night-harbor/)
    await expect(secretary).toHaveAttribute('src', /night-secretary/)

    await page.clock.setSystemTime(new Date('2026-12-03T19:07:00Z'))
    await page.evaluate(() => window.dispatchEvent(new Event('focus')))
    await expect(clock).toHaveText('12/0311:07')
    await expect(stage).toHaveCSS('background-image', /day-harbor/)
    await expect(secretary).toHaveAttribute('src', /day-secretary/)
  })
})

for (const width of [1440, 390]) {
  test(`keeps the poi window fixed while switching panels at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/zh-Hans')
    const preview = page.locator('.poi-preview-window')
    await preview.evaluate((el) => el.scrollIntoView({ block: 'center' }))
    await expect(preview.locator('.docks')).toHaveCount(2)
    for (const dock of await preview.locator('.docks').all()) {
      const fits = await dock.evaluate((card) => {
        const bounds = card.getBoundingClientRect()
        const slots = [...card.children].map((slot) =>
          slot.getBoundingClientRect(),
        )
        return (
          slots.length === 4 &&
          slots.every(
            (slot, i) =>
              slot.top >= (slots[i - 1]?.bottom ?? bounds.top) - 1 &&
              slot.bottom <= bounds.bottom + 1,
          )
        )
      })
      expect(fits).toBe(true)
    }
    const resources = await preview
      .locator('.materials > span')
      .evaluateAll((cells) =>
        cells.map((cell) => {
          const value = document.createRange()
          value.selectNodeContents(cell.lastChild!)
          return [
            cell.firstElementChild!.getBoundingClientRect().left,
            value.getBoundingClientRect().left,
          ]
        }),
      )
    expect(resources).toHaveLength(8)
    for (let i = 2; i < resources.length; i++) {
      expect(resources[i]).toEqual(resources[i % 2])
    }
    const size = () =>
      preview.evaluate((el) => [el.clientWidth, el.clientHeight])
    const initial = await size()
    for (const label of ['舰队', '未卜先知', '设置', '网络设置', '插件抽屉']) {
      const button = preview.getByRole('button', { name: label, exact: true })
      await button.click()
      await expect(button).toHaveAttribute(
        label === '插件抽屉' ? 'aria-expanded' : 'aria-pressed',
        'true',
      )
      expect(await size()).toEqual(initial)
    }
  })
}

test('keeps the home release error readable above the persistent map', async ({
  page,
}) => {
  await page.goto('/en/explore', { waitUntil: 'networkidle' })
  await page.route('**/_serverFn/**', (route) => route.abort())
  await page.getByRole('link', { name: 'Return to home page' }).click()

  const main = page.locator('main')
  await expect(main.getByRole('alert')).toContainText(
    'Release information could not be loaded.',
  )
  await expect(
    main.getByRole('link', { name: 'Releases on GitHub' }),
  ).toHaveAttribute('href', 'https://github.com/poooi/poi/releases')
  await expect(page.locator('.harbour-chart object')).toHaveCount(1)
  await expect(main).toHaveCSS('position', 'relative')
  await expect(main).toHaveCSS('z-index', '10')
  await expect(main).toHaveCSS('background-color', 'rgb(245, 240, 224)')
})

test('loads release versions on the server during client navigation', async ({
  page,
}) => {
  const upstreamRequests: string[] = []
  const serverRequests: string[] = []
  await page.route(
    'https://raw.githubusercontent.com/poooi/poi-release/**',
    (route) => {
      upstreamRequests.push(route.request().url())
      return route.abort()
    },
  )
  page.on('request', (request) => {
    if (new URL(request.url()).pathname.startsWith('/_serverFn/'))
      serverRequests.push(request.url())
  })
  await page.goto('/en/explore', { waitUntil: 'networkidle' })
  await expect(page.locator('.harbour-chart object')).toHaveCount(0)
  await page
    .getByRole('banner')
    .getByRole('link', { name: 'Download', exact: true })
    .click()
  await expect(page.locator('main a[href^="/dist/"]').first()).toBeVisible()
  expect(upstreamRequests).toEqual([])
  expect(serverRequests.length).toBeGreaterThan(0)
})

test('offers direct downloads without retired ia32 packages', async ({
  page,
}) => {
  await page.goto('/en/download', { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: /^Operating system/ }).click()
  await page.getByRole('menuitemradio', { name: 'macOS', exact: true }).click()
  await page.getByRole('button', { name: /^Operating system/ }).click()
  await page
    .getByRole('menuitemradio', { name: 'Windows', exact: true })
    .click()
  const packageSelector = page.getByRole('button', {
    name: /^Architecture & package/,
  })
  await expect(packageSelector).toHaveText('Architecture & package')
  await expect(packageSelector).toHaveAttribute(
    'title',
    'Architecture & package',
  )
  await expect(packageSelector).toHaveAccessibleName(
    'Architecture & package Architecture & package',
  )
  await packageSelector.click()
  await expect(page.getByRole('menuitemradio')).toHaveCount(3)
  await expect(
    page.getByRole('menuitemradio').filter({ hasText: /ia32|32.bit|x86/i }),
  ).toHaveCount(0)
  await page.getByRole('menuitemradio').first().click()
  await expect(page.locator('main a[href^="/dist/"]').first()).toBeVisible()
})

test('reveals map layers in sequence and respects reduced motion', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/en/download')
  await page.locator('.site-shell > header a').first().click()
  await page.waitForSelector('.harbour-chart object')
  const frames = await page.evaluate(async () => {
    const frames: number[][] = []
    const start = performance.now()
    while (performance.now() - start < 2000) {
      const object = document.querySelector<HTMLObjectElement>(
        '.harbour-chart object',
      )
      const layers = object?.contentDocument?.querySelectorAll('#geography > *')
      if (layers?.length)
        frames.push(
          Array.from(layers, (layer) =>
            Number(getComputedStyle(layer).opacity),
          ),
        )
      await new Promise(requestAnimationFrame)
    }
    return frames
  })
  expect(
    frames.some(
      (frame) => frame[0]! > 0 && frame[0]! < 1 && frame[9]! < frame[0]!,
    ),
  ).toBe(true)
  const complete = [1, 1, 1, 1, 1, 1, 1, 0.18, 1, 1]
  expect(frames.at(-1)).toEqual(complete)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('.harbour-chart object')).toHaveCount(1)
  for (const theme of ['light', 'dark']) {
    await page.getByRole('button', { name: 'Theme', exact: true }).click()
    await page
      .getByRole('menuitemradio', {
        name: theme === 'dark' ? 'Chibaheit' : 'Lilywhite',
      })
      .click()
    await expect
      .poll(() =>
        page
          .locator('.harbour-chart object')
          .evaluate((object: HTMLObjectElement) =>
            Array.from(
              object.contentDocument?.querySelectorAll('#geography > *') ?? [],
              (layer) => Number(getComputedStyle(layer).opacity),
            ),
          ),
      )
      .toEqual(complete)
    await expect
      .poll(() =>
        page
          .locator('.harbour-chart object')
          .evaluate((object: HTMLObjectElement) => {
            const background =
              object.contentDocument?.querySelector('svg > rect')
            return background && getComputedStyle(background).fill
          }),
      )
      .toBe(theme === 'dark' ? 'rgb(18, 30, 41)' : 'rgb(245, 240, 223)')
  }
})

test('renders changelog content on the server, visibly without JavaScript', async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()
  const response = await page.goto('http://127.0.0.1:3002/en/changelog')
  expect(response?.status()).toBe(200)
  await expect(page.locator('main')).toContainText(/POI v\d+\.\d+/)
  await expect(page.locator('main')).toHaveCSS('opacity', '1')
  await expect(page.locator('main button[aria-pressed]')).toHaveCount(0)
  await context.close()
})

test('preserves localized social links and attributes the map directly', async ({
  page,
}) => {
  for (const locale of ['zh-Hans', 'zh-Hant', 'en', 'ja', 'ko', 'fr']) {
    await page.context().clearCookies()
    await page.goto('/' + locale)
    const footer = page.locator('footer')
    const chinese = locale.startsWith('zh-')
    await expect(
      footer.locator('a[href="http://weibo.com/letspoi"]'),
    ).toHaveCount(chinese ? 1 : 0)
    await expect(footer.locator('a[href="https://t.me/poiCN"]')).toHaveCount(
      chinese ? 1 : 0,
    )
    await expect(
      footer.locator('a[href="https://discord.gg/6u8rZ2P"]'),
    ).toHaveCount(chinese ? 0 : 1)
    for (const url of [
      'https://github.com/poooi/poi',
      'https://opencollective.com/poi',
      'https://x.com/KochiyaOcean',
    ]) {
      await expect(footer.locator('a[href="' + url + '"]')).toHaveCount(1)
    }
    await expect(footer.locator('a[href*="map-sources"]')).toHaveCount(0)
    await expect(
      page.getByRole('link', { name: '© OpenStreetMap contributors' }),
    ).toBeVisible()
    await expect(
      page.getByRole('link', { name: '© OpenStreetMap contributors' }),
    ).toHaveAttribute('href', 'https://www.openstreetmap.org/copyright')
  }
})

test('drives the centered poi preview from explore features and transitions from home', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/en')

  const homeWindow = page.locator('.poi-preview-window')
  await expect(homeWindow).toBeVisible()
  await expect(homeWindow).toHaveCSS('view-transition-name', 'poi-preview')
  const homeBox = await homeWindow.boundingBox()
  expect(homeBox).not.toBeNull()
  expect(homeBox!.x + homeBox!.width / 2).toBeGreaterThan(720)

  await page
    .getByRole('main')
    .getByRole('link', { name: /Explore/ })
    .click()
  await expect(page).toHaveURL('http://127.0.0.1:3002/en/explore')

  const exploreWindow = page
    .getByRole('region', { name: 'Interactive feature preview' })
    .locator('.poi-preview-window')
  await expect(exploreWindow).toBeVisible()
  await expect(exploreWindow).toHaveCSS('view-transition-name', 'poi-preview')
  const exploreBox = await exploreWindow.boundingBox()
  expect(exploreBox).not.toBeNull()
  expect(Math.abs(exploreBox!.x + exploreBox!.width / 2 - 720)).toBeLessThan(24)

  const initialSize = await exploreWindow.evaluate((el) => [
    el.clientWidth,
    el.clientHeight,
  ])

  const controlsFeature = page.getByRole('button', { name: /Game controls/ })
  await controlsFeature.click()
  await expect(controlsFeature).toHaveAttribute('aria-pressed', 'true')
  await expect(
    exploreWindow.getByRole('button', { name: 'Refresh game', exact: true }),
  ).toBeVisible()
  await controlsFeature.click()
  await expect(controlsFeature).toHaveAttribute('aria-pressed', 'false')
  await expect(
    exploreWindow.getByRole('button', { name: 'Refresh game', exact: true }),
  ).toHaveCount(0)

  const proxyFeature = page.getByRole('button', {
    name: 'Network proxy',
    exact: true,
  })
  await proxyFeature.click()
  await expect(proxyFeature).toHaveAttribute('aria-pressed', 'true')
  await expect(
    exploreWindow.getByRole('button', { name: 'Network', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true')
  await expect(exploreWindow.locator('select')).toHaveValue('socks5')

  await page.getByRole('button', { name: 'Next feature', exact: true }).click()
  await expect(
    page.getByRole('button', {
      name: 'Admiral, resources & fleets',
      exact: true,
    }),
  ).toHaveAttribute('aria-pressed', 'true')

  const docksFeature = page.getByRole('button', {
    name: 'Expeditions, docks & quests',
    exact: true,
  })
  await docksFeature.click()
  for (const label of ['Docking', 'Construction', 'Expedition', 'Quest']) {
    await expect(exploreWindow.getByLabel(label, { exact: true })).toHaveCSS(
      'box-shadow',
      /inset[^,]*2px|2px[^,]*inset/,
    )
  }

  const pluginsFeature = page.getByRole('button', {
    name: 'Plugin extensions',
    exact: true,
  })
  await pluginsFeature.click()
  await expect(pluginsFeature).toHaveAttribute('aria-pressed', 'true')
  await expect(
    exploreWindow.getByRole('button', { name: 'Prophet', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true')

  expect(
    await exploreWindow.evaluate((el) => [el.clientWidth, el.clientHeight]),
  ).toEqual(initialSize)

  await page.getByRole('link', { name: 'Return to home page' }).click()
  await expect(page).toHaveURL('http://127.0.0.1:3002/en')
  const returnedWindow = page.locator('.harbour-home .poi-preview-window')
  await expect(returnedWindow).toBeVisible()
  await expect(
    returnedWindow.getByRole('button', { name: 'Overview', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true')
  await expect(
    returnedWindow.getByRole('button', { name: 'Refresh game', exact: true }),
  ).toHaveCount(0)
})
