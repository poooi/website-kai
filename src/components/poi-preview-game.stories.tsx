import type { Meta, StoryObj } from '@storybook/react-vite'
import { PoiPreviewGame } from './poi-preview-game'

const hours = { dawn: 6, day: 12, dusk: 18, night: 22 }
type SceneArgs = { month: number; period: keyof typeof hours }

const meta = {
  title: 'Homepage/Seasonal harbor',
  args: { month: 1, period: 'day' },
  argTypes: {
    month: {
      control: 'select',
      options: Array.from({ length: 12 }, (_, index) => index + 1),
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
} satisfies Meta<SceneArgs>

export default meta
export const Harbor: StoryObj<typeof meta> = {}
