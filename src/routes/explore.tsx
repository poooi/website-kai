import { Link, createFileRoute } from '@tanstack/react-router'
import { useSetAtom } from 'jotai'
import { useEffect, useLayoutEffect, useState } from 'react'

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

  const applyPreviewPreset = useSetAtom(applyPreviewPresetAtom)
  const resetPreviewState = useSetAtom(resetPreviewStateAtom)

  useIsomorphicLayoutEffect(() => {
    return () => {
      resetPreviewState()
    }
  }, [resetPreviewState])

  function selectFeature(index: number) {
    if (activeIndex === index) {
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
  }

  function handleManualPreviewInteract() {
    setActiveIndex(null)
    setHighlight(null)
  }

  return (
    <Transition>
      <PageHeader title={m.explore()} />

      <section aria-labelledby="explore-features" className="space-y-8">
        <div className="mx-auto w-full max-w-[1080px]">
          <PoiPreview
            os={os}
            highlight={highlight}
            onInteract={handleManualPreviewInteract}
            animateEntry={false}
          />
          <p className="mt-4 text-center text-sm text-muted-foreground">
            {m.exploreInteractiveHint()}
          </p>
        </div>

        <div className="space-y-4 pt-2">
          <h2
            id="explore-features"
            className="text-2xl font-semibold tracking-tight text-foreground"
          >
            {content.featuresHeading}
          </h2>
          <div className="grid grid-cols-1 gap-x-10 gap-y-2 sm:grid-cols-2">
            {content.features.map((description, index) => {
              const feature = exploreFeatures[index]
              const isActive = activeIndex === index
              return (
                <button
                  key={feature?.id ?? index}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => selectFeature(index)}
                  className={cn(
                    'group cursor-pointer border-t border-border px-3 py-4 text-left transition-colors duration-150',
                    isActive
                      ? 'border-t-2 border-navigation bg-accent/40'
                      : 'hover:bg-accent/20',
                  )}
                >
                  <span
                    className={cn(
                      'block text-base font-semibold transition-colors duration-150',
                      isActive
                        ? 'text-navigation'
                        : 'text-foreground group-hover:text-navigation',
                    )}
                  >
                    {feature?.title()}
                  </span>
                  <span className="mt-1.5 block text-base/7 text-copy">
                    {description}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </section>

      <section className="mt-14 border-t border-border pt-10">
        <PageProse>
          <h2>{content.aboutHeading}</h2>
          {content.aboutParagraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </PageProse>
        <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-3">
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
