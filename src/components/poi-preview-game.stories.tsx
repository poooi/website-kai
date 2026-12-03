import type { Meta, StoryObj } from '@storybook/react-vite'
import { PoiPreviewGame } from './poi-preview-game'

const hours = { dawn: 6, day: 12, dusk: 18, night: 22 }
const months = Array.from({ length: 12 }, (_, index) => index + 1)
const monthName = new Intl.DateTimeFormat('en', { month: 'long' })
type SceneArgs = { month: number; period: keyof typeof hours }

const meta = {
  title: 'Homepage/Seasonal harbor',
} satisfies Meta<SceneArgs>

export default meta

export const Overview: StoryObj = {
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  render: () => (
    <main className="mx-auto max-w-[112rem] bg-white p-4 text-slate-900 sm:p-6">
      <h1 className="mb-6 text-2xl font-semibold">Seasonal harbor</h1>
      {months.map((month) => (
        <section
          key={month}
          aria-labelledby={`month-${month}`}
          className="mb-8 border-t border-slate-300 pt-3"
        >
          <h2 id={`month-${month}`} className="mb-3 text-lg font-semibold">
            {monthName.format(new Date(2026, month - 1, 15))}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Object.entries(hours).map(([period, hour]) => (
              <figure key={period}>
                <PoiPreviewGame
                  mac={false}
                  time={new Date(2026, month - 1, 15, hour)}
                />
                <figcaption className="mt-1 flex justify-between gap-2 text-sm">
                  <span className="capitalize">{period}</span>
                  <span className="text-slate-600 tabular-nums">
                    {String(hour).padStart(2, '0')}:00
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      ))}
    </main>
  ),
}

export const Harbor: StoryObj<SceneArgs> = {
  args: { month: 1, period: 'day' },
  argTypes: {
    month: {
      control: 'select',
      options: months,
    },
    period: { control: 'radio', options: Object.keys(hours) },
  },
  render: ({ month, period }) => (
    <div className="mx-auto w-full max-w-5xl">
      <PoiPreviewGame
        mac={false}
        time={new Date(2026, month - 1, 15, hours[period])}
      />
    </div>
  ),
}
