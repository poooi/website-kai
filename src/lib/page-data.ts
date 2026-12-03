import {
  createIsomorphicFn,
  createServerFn,
  createServerOnlyFn,
} from '@tanstack/react-start'
import { getRequestHeaders } from '@tanstack/react-start/server'
import { compare } from 'compare-versions'

import {
  fetchPoiVersions,
  poiVersionsSchema,
  type PoiVersions,
} from '~/lib/fetch-poi-versions'
import { isSupportedLocale, type SupportedLocale } from '~/lib/i18n-routing'
import {
  detectRequestPlatform,
  getDownloadLink,
  type OS,
  type RequestPlatformResult,
  Target,
} from '~/lib/target'
import { getLocale } from '~/paraglide/runtime'

const exploreContentByLocale = import.meta.glob<string>(
  '../contents/explore/*.md',
  {
    eager: true,
    query: '?raw',
    import: 'default',
  },
)

// Upstream no longer supports 32-bit Windows.
const supportedTargets: Target[] = Object.values(Target).filter(
  (target) => target !== Target.win32 && target !== Target.win32Setup,
)

const getCurrentRequestHeaders = createServerOnlyFn(
  () => new Headers(getRequestHeaders()),
)

const loadPoiVersions = async () => {
  const fixture = process.env.TANSTACK_TEST_POI_VERSIONS
  if (fixture) {
    try {
      return poiVersionsSchema.parse(JSON.parse(fixture) as unknown)
    } catch (error) {
      throw new Error('Invalid TANSTACK_TEST_POI_VERSIONS fixture JSON', {
        cause: error,
      })
    }
  }

  return await fetchPoiVersions()
}

const loadPoiVersionsFromServer = createServerFn({ method: 'GET' }).handler(
  async () => loadPoiVersions(),
)

const loadPoiVersionsForRequest = createIsomorphicFn()
  .server(() => loadPoiVersions())
  .client(() => loadPoiVersionsFromServer())

const buildDownloadData = (
  poiVersions: PoiVersions,
  platform: RequestPlatformResult,
) => ({
  betaUrl: supportedTargets.includes(platform.target)
    ? getDownloadLink(poiVersions.betaVersion, platform.target)
    : 'https://github.com/poooi/poi/releases',
  supportedTargets,
  platform,
  poiVersions,
  showBeta: compare(poiVersions.version, poiVersions.betaVersion, '<'),
  stableUrl: supportedTargets.includes(platform.target)
    ? getDownloadLink(poiVersions.version, platform.target)
    : 'https://github.com/poooi/poi/releases',
})

export const requireSupportedLocale = (locale: string): SupportedLocale => {
  if (!isSupportedLocale(locale)) {
    // TanStack route loaders consume thrown Responses for HTTP status control.
    // eslint-disable-next-line @typescript-eslint/only-throw-error
    throw new Response('', { status: 404 })
  }

  return locale
}

export const loadRequestAwarePageData = async () => {
  const headers =
    typeof document === 'undefined' ? getCurrentRequestHeaders() : new Headers()
  const [poiVersions, platform] = await Promise.all([
    loadPoiVersionsForRequest(),
    detectRequestPlatform(headers),
  ])

  return buildDownloadData(poiVersions, platform)
}

export interface ExploreContent {
  aboutHeading: string
  aboutParagraphs: string[]
  featuresHeading: string
  features: string[]
}

const exploreContentCache = new Map<SupportedLocale, ExploreContent>()

const parseExploreMarkdown = (markdown: string): ExploreContent => {
  let section: 'about' | 'features' | null = null
  let aboutHeading = ''
  let featuresHeading = ''
  const aboutParagraphs: string[] = []
  const features: string[] = []

  for (const rawLine of markdown.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line) continue
    if (line.startsWith('## ')) {
      const heading = line.slice(3).trim()
      if (!aboutHeading) {
        aboutHeading = heading
        section = 'about'
      } else {
        featuresHeading = heading
        section = 'features'
      }
      continue
    }
    if (section === 'about') {
      aboutParagraphs.push(line)
    } else if (section === 'features' && line.startsWith('- ')) {
      features.push(line.slice(2).trim())
    }
  }

  return { aboutHeading, aboutParagraphs, featuresHeading, features }
}

export const loadExploreData = async (
  locale: string = getLocale(),
): Promise<{ content: ExploreContent; os: OS }> => {
  const supportedLocale = requireSupportedLocale(locale)
  let content = exploreContentCache.get(supportedLocale)
  if (!content) {
    const raw =
      exploreContentByLocale[`../contents/explore/${supportedLocale}.md`]
    if (!raw) {
      // TanStack route loaders consume thrown Responses for HTTP status control.
      // eslint-disable-next-line @typescript-eslint/only-throw-error
      throw new Response('', { status: 404 })
    }
    content = parseExploreMarkdown(raw)
    exploreContentCache.set(supportedLocale, content)
  }

  const headers =
    typeof document === 'undefined' ? getCurrentRequestHeaders() : new Headers()
  const platform = await detectRequestPlatform(headers)

  return { content, os: platform.os }
}
