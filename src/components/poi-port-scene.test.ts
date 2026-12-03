import { describe, expect, it } from 'vitest'

import { getPortScene } from './poi-port-scene'

describe('seasonal port art', () => {
  it('resolves a matching harbor and secretary for all twelve months and four periods', () => {
    for (let month = 1; month <= 12; month++) {
      for (const [hour, period] of [
        [5, 'dawn'],
        [8, 'day'],
        [17, 'dusk'],
        [20, 'night'],
      ] as const) {
        const scene = getPortScene(new Date(2026, month - 1, 15, hour))
        const path = `/poi-seasonal/${String(month).padStart(2, '0')}/${period}`
        expect(scene.harbor, `${path} harbor`).toContain(`${path}-harbor.webp`)
        expect(scene.secretary, `${path} secretary`).toContain(
          `${path}-secretary.webp`,
        )
      }
    }
  })
})
