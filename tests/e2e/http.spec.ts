import { expect, test } from '@playwright/test'

const pngSignature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]
const socialImageSnapshot = 'social-image.png'

test('renders the isolated TanStack preview route', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.context().addCookies([
    {
      name: 'NEXT_LOCALE',
      url: 'http://127.0.0.1:3002',
      value: 'ja',
    },
  ])
  const response = await page.goto('/')

  await expect(page.getByRole('heading', { name: 'poi' })).toBeVisible()
  const logo = page.locator(
    '.harbour-home section[aria-labelledby="brand"] img',
  )
  await expect(logo).toHaveAttribute('src', /\/assets\/poi-[^/]+\.svg$/)
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute(
    'href',
    (await logo.getAttribute('src'))!,
  )
  await expect
    .poll(() => logo.evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBeGreaterThan(0)
  await expect(page.getByText(/拡張可能/)).toBeVisible()
  await expect(
    page.getByRole('link', { name: 'ダウンロードオプション' }),
  ).toBeVisible()
  await expect(page.locator('body')).toHaveCSS(
    'background-color',
    'rgb(245, 240, 224)',
  )
  expect(response).not.toBeNull()
  const headers = response!.headers()
  expect(headers['x-poi-codename']).toBe('Shiratsuyu')
  expect(headers['x-poi-greetings']).toBe('poi?')
  expect(headers['accept-ch']).toContain('Sec-CH-UA-Platform')
  expect(headers['accept-ch']).toContain('Sec-CH-Prefers-Color-Scheme')
  expect(headers['critical-ch']).toContain('Sec-CH-UA-Platform')
  expect(headers['critical-ch']).toContain('Sec-CH-Prefers-Color-Scheme')
  expect(headers['permissions-policy']).toContain('ch-ua-arch=(self)')
  expect(headers['permissions-policy']).toContain('ch-ua-bitness=(self)')
  expect(headers['permissions-policy']).toContain('ch-ua-platform=(self)')
  expect(headers.vary).toContain('Sec-CH-UA-Platform')
  expect(headers.vary).toContain('Sec-CH-Prefers-Color-Scheme')
  expect(headers['cache-control']).toBe('no-store')
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    'content',
    'https://poi.moe/opengraph-image',
  )
  await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute(
    'content',
    'https://poi.moe/twitter-image',
  )
})

test('marks HEAD page responses as no-store', async ({ request }) => {
  const response = await request.head('/')

  expect(response.status()).toBe(200)
  expect(response.headers()['x-poi-codename']).toBe('Shiratsuyu')
  expect(response.headers()['cache-control']).toBe('no-store')
})

test('keeps request-personalized pages uncacheable and varied by request hints', async ({
  request,
}) => {
  for (const path of ['/', '/en', '/en/download']) {
    const response = await request.get(path, {
      headers: {
        'Sec-CH-Prefers-Color-Scheme': 'dark',
        'Sec-CH-UA-Arch': '"arm"',
        'Sec-CH-UA-Bitness': '"64"',
        'Sec-CH-UA-Mobile': '?0',
        'Sec-CH-UA-Platform': '"macOS"',
      },
    })
    const headers = response.headers()

    expect(response.status()).toBe(200)
    expect(headers['cache-control']).toBe('no-store')
    expect(headers['accept-ch']).toContain('Sec-CH-UA-Platform')
    expect(headers['accept-ch']).toContain('Sec-CH-Prefers-Color-Scheme')
    expect(headers['permissions-policy']).toContain('ch-ua-arch=(self)')
    expect(headers['permissions-policy']).toContain('ch-ua-bitness=(self)')
    expect(headers['permissions-policy']).toContain('ch-ua-platform=(self)')
    for (const value of [
      'Sec-CH-UA-Platform',
      'Sec-CH-UA-Arch',
      'Sec-CH-UA-Bitness',
      'Sec-CH-UA-Mobile',
      'Sec-CH-Prefers-Color-Scheme',
    ]) {
      expect(headers.vary).toContain(value)
    }
  }
})

test('serves static assets before SSR with cache headers', async ({
  request,
}) => {
  const response = await request.get('/favicon.ico')

  expect(response.status()).toBe(200)
  expect(response.headers()['x-poi-codename']).toBeUndefined()
  expect(response.headers()['accept-ch']).toBeUndefined()
  expect(response.headers()['cache-control']).toContain('public')
})

test('serves copied IBM Plex font assets', async ({ request }) => {
  const cssPath = '/fonts/plex-sans/IBMPlexSans-Regular.css'
  const response = await request.get(cssPath)

  expect(response.status()).toBe(200)
  expect(response.headers()['cache-control']).toBe('public,max-age=604800')
  const css = await response.text()
  expect(css).toContain('IBM Plex Sans')
  expect(css).toContain('font-display: swap')

  const fontPath = /url\(["']?(.+?\.woff2)["']?\)/.exec(css)?.[1]
  expect(fontPath).toBeTruthy()
  const fontUrl = new URL(fontPath!, `https://example.test${cssPath}`).pathname
  const fontResponse = await request.get(fontUrl)

  expect(fontResponse.status()).toBe(200)
  expect(fontResponse.headers()['cache-control']).toBe('public,max-age=604800')
  expect(fontResponse.headers()['content-type']).toContain('font/woff2')
})

test('serves hashed Vite assets with immutable cache headers', async ({
  page,
  request,
}) => {
  await page.goto('/')
  const scriptSrc = await page
    .locator('script[src^="/assets/"]')
    .first()
    .getAttribute('src')

  expect(scriptSrc).toBeTruthy()
  const response = await request.get(scriptSrc!)

  expect(response.status()).toBe(200)
  expect(response.headers()['cache-control']).toBe(
    'public,max-age=31536000,immutable',
  )
})

test('serves generated social image routes', async ({ request }) => {
  let expectedImage: Buffer | undefined

  for (const path of [
    '/opengraph-image',
    '/opengraph-image/',
    '/twitter-image',
    '/twitter-image/',
  ]) {
    const response = await request.get(path)

    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).toBe('image/png')
    expect(response.headers()['cache-control']).toBe('public,max-age=3600')
    expect(response.headers()['accept-ch']).toBeUndefined()
    expect(response.headers().vary).not.toContain('Sec-CH-UA-Platform')

    const image = await response.body()
    expect([...image.subarray(0, pngSignature.length)]).toEqual(pngSignature)
    const dataView = new DataView(image.buffer, image.byteOffset)
    expect(dataView.getUint32(16)).toBe(1200)
    expect(dataView.getUint32(20)).toBe(630)
    expect(image.byteLength).toBeGreaterThan(10_000)

    if (expectedImage) {
      expect(image).toEqual(expectedImage)
    } else {
      expectedImage = image
      expect(image).toMatchSnapshot(socialImageSnapshot, {
        maxDiffPixelRatio: 0.001,
      })
    }
  }
})

test('serves social image HEAD requests with headers and no body', async ({
  request,
}) => {
  for (const path of [
    '/opengraph-image',
    '/opengraph-image/',
    '/twitter-image',
    '/twitter-image/',
  ]) {
    const response = await request.head(path)

    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).toBe('image/png')
    expect(response.headers()['cache-control']).toBe('public,max-age=3600')
    expect(response.headers()['accept-ch']).toBeUndefined()
    expect(response.headers().vary).not.toContain('Sec-CH-UA-Platform')
    expect((await response.body()).byteLength).toBe(0)
  }
})

test('reserves monitoring route without locale/page headers', async ({
  request,
}) => {
  for (const path of ['/api/monitoring', '/api/monitoring/']) {
    const response = await request.get(path, { maxRedirects: 0 })

    expect(response.status()).toBe(405)
    expect(response.headers().allow).toBe('POST')
    expect(response.headers()['x-poi-codename']).toBe('Shiratsuyu')
    expect(response.headers()['accept-ch']).toBeUndefined()

    const malformedResponse = await request.post(path, {
      data: 'not-json',
      maxRedirects: 0,
    })
    expect(malformedResponse.status()).toBe(400)
  }
})

test('serves status through the TanStack Worker route', async ({ request }) => {
  const response = await request.get('/status', {
    headers: {
      'CF-IPCountry': 'JP',
    },
  })

  expect(response.status()).toBe(200)
  expect(response.headers()['x-poi-codename']).toBe('Shiratsuyu')
  expect(response.headers()['accept-ch']).toBeUndefined()
  await expect(response.json()).resolves.toEqual({
    message: 'poi poi poi!',
    region: 'JP',
  })
})

test('serves dist artifact redirects through the TanStack Worker route', async ({
  request,
}) => {
  const response = await request.get('/dist/poi-10.9.2-win.7z', {
    maxRedirects: 0,
  })

  expect(response.status()).toBe(301)
  expect(response.headers()['x-poi-codename']).toBe('Shiratsuyu')
  expect(response.headers().location).toBe(
    'https://github.com/poooi/poi/releases/download/v10.9.2/poi-10.9.2-win.7z',
  )
})

test('serves invalid proxy route inputs as 404 through TanStack', async ({
  request,
}) => {
  const fcdResponse = await request.get('/fcd/meta.md')
  const updateResponse = await request.get('/update/file.exe')
  const distResponse = await request.get('/dist/file.exe')

  for (const response of [fcdResponse, updateResponse, distResponse]) {
    expect(response.status()).toBe(404)
    expect(response.headers()['x-poi-codename']).toBe('Shiratsuyu')
  }
})

test('keeps proxy subroutes out of page locale/header handling', async ({
  request,
}) => {
  const response = await request.get('/dist/en', {
    headers: {
      Cookie: 'NEXT_LOCALE=fr',
    },
    maxRedirects: 0,
  })

  expect(response.status()).toBe(404)
  expect(response.headers().location).toBeUndefined()
  expect(response.headers()['x-poi-codename']).toBe('Shiratsuyu')
  expect(response.headers()['accept-ch']).toBeUndefined()
  expect(response.headers()['critical-ch']).toBeUndefined()
  expect(response.headers()['cache-control']).not.toBe('no-store')
  expect(response.headers().vary).not.toContain('Sec-CH-UA-Platform')
})

test('keeps proxy collection roots reserved before locale redirects', async ({
  request,
}) => {
  for (const path of [
    '/dist',
    '/dist/',
    '/fcd',
    '/fcd/',
    '/update',
    '/update/',
  ]) {
    for (const method of ['GET', 'HEAD', 'POST']) {
      const response = await request.fetch(path, {
        method,
        headers: {
          Cookie: 'NEXT_LOCALE=en',
        },
        maxRedirects: 0,
      })

      expect(response.status()).toBe(404)
      expect(response.headers().location).toBeUndefined()
      expect(response.headers()['x-poi-codename']).toBe('Shiratsuyu')
      expect((await response.body()).byteLength).toBe(0)
    }
  }
})

test('returns 404 for unknown localized page shapes', async ({ request }) => {
  for (const path of [
    '/missing',
    '/en/missing',
    '/xx/download',
    '/fr/download/extra',
  ]) {
    const response = await request.get(path, {
      maxRedirects: 0,
    })

    expect(response.status()).toBe(404)
    expect(response.headers().location).toBeUndefined()
    expect(response.headers()['x-poi-codename']).toBe('Shiratsuyu')
  }
})

test('serves the public credits proxy with CORS and no locale redirect', async ({
  request,
}) => {
  const manifest = await request.get('/api/credits/manifest.json')
  expect(manifest.status()).toBe(200)
  expect(manifest.headers()['content-type']).toContain('application/json')
  expect(manifest.headers()['access-control-allow-origin']).toBe('*')
  expect(manifest.headers()['cache-control']).toBe('public, max-age=300')
  expect(manifest.headers().location).toBeUndefined()

  const raw: unknown = await manifest.json()
  const body = raw as {
    contributors: unknown[]
    supporters: unknown[]
    sheets: { url: string }[]
  }
  expect(Array.isArray(body.contributors)).toBe(true)
  expect(Array.isArray(body.supporters)).toBe(true)
  const sheet = body.sheets[0]?.url ?? ''
  expect(sheet).toMatch(/^avatars-\d+\.[0-9a-f]+\.(png|webp)$/)
  expect(
    new URL(sheet, 'http://127.0.0.1:3002/api/credits/manifest.json').origin,
  ).toBe('http://127.0.0.1:3002')

  const image = await request.get(`/api/credits/${sheet}`)
  expect(image.status()).toBe(200)
  expect(image.headers()['content-type']).toMatch(/^image\/(png|webp)$/)
  expect(image.headers()['access-control-allow-origin']).toBe('*')
  expect(image.headers()['cache-control']).toBe(
    'public, max-age=31536000, immutable',
  )

  // The legacy sprite prefix serves the same shared resource.
  const legacy = await request.get(`/api/credits-sprite/${sheet}`)
  expect(legacy.status()).toBe(200)
  expect(legacy.headers()['content-type']).toMatch(/^image\/(png|webp)$/)
  expect(legacy.headers()['access-control-allow-origin']).toBe('*')
  expect(legacy.headers()['cache-control']).toBe(
    'public, max-age=31536000, immutable',
  )

  const head = await request.head('/api/credits/manifest.json')
  expect(head.status()).toBe(200)
  expect((await head.body()).byteLength).toBe(0)

  // Framework HEAD: both sprite prefixes succeed; missing 404s and the PNG
  // fixture served under a .webp name is a deterministic 502.
  for (const path of [
    `/api/credits/${sheet}`,
    `/api/credits-sprite/${sheet}`,
  ]) {
    const spriteHead = await request.head(path)
    expect(spriteHead.status(), path).toBe(200)
    expect((await spriteHead.body()).byteLength, path).toBe(0)
  }
  const missingHead = await request.head('/api/credits/not-a-sheet.txt')
  expect(missingHead.status()).toBe(404)
  expect((await missingHead.body()).byteLength).toBe(0)
  const mismatchHead = await request.head('/api/credits/avatars-0.abcdef.webp')
  expect(mismatchHead.status()).toBe(502)
  expect((await mismatchHead.body()).byteLength).toBe(0)

  // Non-GET/HEAD methods get 405 with Allow on every route shape.
  for (const path of [
    '/api/credits/manifest.json',
    `/api/credits/${sheet}`,
    `/api/credits-sprite/${sheet}`,
  ]) {
    const post = await request.post(path)
    expect(post.status(), path).toBe(405)
    expect(post.headers().allow, path).toBe('GET, HEAD, OPTIONS')
  }

  const missing = await request.get('/api/credits/not-a-sheet.txt')
  expect(missing.status()).toBe(404)
  const legacyManifest = await request.get('/api/credits-sprite/manifest.json')
  expect(legacyManifest.status()).toBe(404)
})
