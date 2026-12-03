import { Link, createFileRoute } from '@tanstack/react-router'
import { useSetAtom } from 'jotai'
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'

import { PageHeader } from '~/components/page-header'
import { PageProse } from '~/components/page-prose'
import { PoiPreview } from '~/components/poi-preview'
import {
  applyPreviewPresetAtom,
  resetPreviewStateAtom,
  type PreviewHighlight,
  type PreviewPreset,
} from '~/components/poi-preview-state'
import { Transition } from '~/components/transition'
import { Button } from '~/components/ui/button'
import { loadExploreData } from '~/lib/page-data'
import { cn } from '~/lib/utils'
import { m } from '~/paraglide/messages'
import { getLocale } from '~/paraglide/runtime'

export const Route = createFileRoute('/explore')({
  loaderDeps: () => ({ locale: getLocale() }),
  loader: async ({ deps }) => loadExploreData(deps.locale),
  staleTime: 5 * 60_000,
  head: () => ({
    meta: [
      {
        title: `poi | ${m.kanColleBrowser()} | ${m.explore()}`,
      },
    ],
  }),
  component: ExplorePage,
})

interface ExploreFeature {
  id: string
  title: () => string
  preset: () => PreviewPreset
}

const exploreFeatures: readonly ExploreFeature[] = [
  {
    id: 'controls',
    title: m.exploreFeatureControls,
    preset: () => ({
      tab: 'overview',
      drawer: false,
      expandedStatus: true,
      highlight: 'status',
      log: m.previewFitted(),
    }),
  },
  {
    id: 'proxy',
    title: m.exploreFeatureProxy,
    preset: () => ({
      tab: 'settings',
      settingsPane: 3,
      proxy: 'socks5',
      drawer: false,
      expandedStatus: false,
      highlight: 'settings',
      log: m.previewDemoAction({ action: m.previewPrefProxy() }),
    }),
  },
  {
    id: 'overview',
    title: m.exploreFeatureOverview,
    preset: () => ({
      tab: 'overview',
      fleet: 0,
      drawer: false,
      expandedStatus: false,
      highlight: 'overview-core',
    }),
  },
  {
    id: 'docks',
    title: m.exploreFeatureDocks,
    preset: () => ({
      tab: 'overview',
      drawer: false,
      expandedStatus: false,
      highlight: 'docks',
    }),
  },
  {
    id: 'alerts',
    title: m.exploreFeatureAlerts,
    preset: () => ({
      tab: 'settings',
      settingsPane: 1,
      drawer: false,
      expandedStatus: false,
      highlight: 'settings',
      log: m.previewDemoAction({ action: m.previewPrefNotify() }),
    }),
  },
  {
    id: 'appearance',
    title: m.exploreFeatureAppearance,
    preset: () => ({
      tab: 'settings',
      settingsPane: 2,
      drawer: false,
      expandedStatus: false,
      highlight: 'settings',
      log: m.previewDemoAction({ action: m.previewPrefDisplay() }),
    }),
  },
  {
    id: 'languages',
    title: m.exploreFeatureLanguages,
    preset: () => ({
      tab: 'settings',
      settingsPane: 0,
      drawer: false,
      expandedStatus: false,
      highlight: 'settings',
      log: m.previewDemoAction({ action: m.previewPrefLanguage() }),
    }),
  },
  {
    id: 'plugins',
    title: m.exploreFeaturePlugins,
    preset: () => ({
      tab: 'prophet',
      drawer: false,
      expandedStatus: false,
      highlight: 'plugins',
      log: m.previewDemoAction({ action: m.previewProphetName() }),
    }),
  },
] as const

const useIsomorphicLayoutEffect =
  typeof document !== 'undefined' ? useLayoutEffect : useEffect

function ExplorePage() {
  const { content, os } = Route.useLoaderData()
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const [highlight, setHighlight] = useState<PreviewHighlight>(null)
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([])

  const applyPreviewPreset = useSetAtom(applyPreviewPresetAtom)
  const resetPreviewState = useSetAtom(resetPreviewStateAtom)

  useIsomorphicLayoutEffect(() => {
    return () => {
      resetPreviewState()
    }
  }, [resetPreviewState])

  const featureCount = Math.min(content.features.length, exploreFeatures.length)

  function selectFeature(index: number, { toggle = true } = {}) {
    if (toggle && activeIndex === index) {
      setActiveIndex(null)
      setHighlight(null)
      resetPreviewState()
      return
    }
    const feature = exploreFeatures[index]
    if (!feature) return
    const preset = feature.preset()
    setActiveIndex(index)
    setHighlight(preset.highlight)
    applyPreviewPreset(preset)
    buttonRefs.current[index]?.scrollIntoView({
      block: 'nearest',
      inline: 'nearest',
    })
  }

  function stepFeature(delta: -1 | 1) {
    if (featureCount === 0) return
    const next =
      activeIndex === null
        ? delta > 0
          ? 0
          : featureCount - 1
        : (activeIndex + delta + featureCount) % featureCount
    selectFeature(next, { toggle: false })
  }

  function handleManualPreviewInteract() {
    setActiveIndex(null)
    setHighlight(null)
  }

  const activeDescription =
    activeIndex !== null ? content.features[activeIndex] : undefined

  return (
    <Transition>
      <PageHeader title={m.explore()} />

      <section aria-labelledby="explore-preview">
        <h2 id="explore-preview" className="sr-only">
          {m.exploreFeaturePreview()}
        </h2>
        <div className="mx-auto w-full max-w-[1080px]">
          <PoiPreview
            os={os}
            highlight={highlight}
            onInteract={handleManualPreviewInteract}
            animateEntry={false}
          />

          <div className="mt-4 space-y-3">
            <div
              role="group"
              aria-labelledby="explore-preview"
              className="-mx-1 flex [scrollbar-width:thin] gap-1.5 overflow-x-auto px-1 py-0.5 md:mx-0 md:grid md:grid-cols-4 md:gap-2 md:overflow-visible md:px-0 md:py-0"
            >
              {content.features.slice(0, featureCount).map((_, index) => {
                const feature = exploreFeatures[index]!
                const isActive = activeIndex === index
                return (
                  <button
                    key={feature.id}
                    ref={(el) => {
                      buttonRefs.current[index] = el
                    }}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => selectFeature(index)}
                    className={cn(
                      'min-h-10 shrink-0 cursor-pointer rounded-md border px-3 py-2 text-left text-sm font-medium whitespace-nowrap transition-colors duration-150 md:shrink md:whitespace-normal',
                      isActive
                        ? 'border-navigation bg-accent/50 text-navigation'
                        : 'border-border/80 text-foreground hover:border-navigation/60 hover:bg-accent/25 hover:text-navigation',
                    )}
                  >
                    {feature.title()}
                  </button>
                )
              })}
            </div>

            <div className="flex items-start justify-between gap-4 border-t border-border pt-3">
              <p
                className={cn(
                  'min-h-10 flex-1 text-base/7',
                  activeDescription ? 'text-copy' : 'text-muted-foreground',
                )}
                aria-live="polite"
              >
                {activeDescription ?? m.exploreInteractiveHint()}
              </p>
              <div className="flex shrink-0 items-center gap-1">
                <span className="mr-1 font-mono text-xs text-muted-foreground tabular-nums">
                  {activeIndex !== null ? activeIndex + 1 : '–'} /{' '}
                  {featureCount}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={m.explorePreviousFeature()}
                  title={m.explorePreviousFeature()}
                  onClick={() => stepFeature(-1)}
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={m.exploreNextFeature()}
                  title={m.exploreNextFeature()}
                  onClick={() => stepFeature(1)}
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-12 border-t border-border pt-10">
        <PageProse>
          <h2>{content.aboutHeading}</h2>
          {content.aboutParagraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </PageProse>

        <details className="group mt-8 border-t border-border pt-5">
          <summary
            id="explore-features"
            className="flex cursor-pointer list-none items-center justify-between gap-2 text-lg font-semibold text-foreground transition-colors duration-150 hover:text-navigation [&::-webkit-details-marker]:hidden"
          >
            {content.featuresHeading}
            <ChevronDown
              className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-150 group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <ul className="mt-4 grid grid-cols-1 gap-x-10 gap-y-4 sm:grid-cols-2">
            {content.features.map((description, index) => (
              <li
                key={exploreFeatures[index]?.id ?? index}
                className="border-t border-border/60 pt-3 text-base/7 text-copy"
              >
                <strong className="block font-semibold text-foreground">
                  {exploreFeatures[index]?.title()}
                </strong>
                {description}
              </li>
            ))}
          </ul>
        </details>

        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3">
          <Link className="text-link text-base font-medium" to="/plugins">
            {m.plugins()} <span aria-hidden="true">→</span>
          </Link>
          <Link className="text-link text-base font-medium" to="/download">
            {m.download()} <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </Transition>
  )
}
