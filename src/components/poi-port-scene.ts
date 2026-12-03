// Import asset URLs so that the browser only fetches the two rendered layers.
const layers = import.meta.glob<string>('../assets/poi-seasonal/*/*.webp', {
  eager: true,
  import: 'default',
  query: '?url&no-inline',
})

function portPeriod(hour: number) {
  if (hour < 5 || hour >= 20) return 'night'
  if (hour < 8) return 'dawn'
  if (hour < 17) return 'day'
  return 'dusk'
}

export function getPortScene(time: Date) {
  const month = String(time.getMonth() + 1).padStart(2, '0')
  const prefix = `../assets/poi-seasonal/${month}/${portPeriod(time.getHours())}`
  return {
    harbor: layers[`${prefix}-harbor.webp`],
    secretary: layers[`${prefix}-secretary.webp`],
  }
}
