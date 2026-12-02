import { useEffect, useState } from 'react'

const twoDigits = (value: number) => String(value).padStart(2, '0')

export function PoiPortClock() {
  const [now, setNow] = useState<Date | null>(null)

  useEffect(() => {
    let timer: number
    const sync = () => {
      window.clearTimeout(timer)
      if (document.hidden) return
      const current = new Date()
      setNow(current)
      timer = window.setTimeout(sync, 60_000 - (current.getTime() % 60_000))
    }
    sync()
    document.addEventListener('visibilitychange', sync)
    window.addEventListener('focus', sync)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', sync)
      window.removeEventListener('focus', sync)
    }
  }, [])

  return (
    <div className="kc-clock">
      <small>
        {now
          ? `${twoDigits(now.getMonth() + 1)}/${twoDigits(now.getDate())}`
          : '––/––'}
      </small>
      {now
        ? `${twoDigits(now.getHours())}:${twoDigits(now.getMinutes())}`
        : '––:––'}
    </div>
  )
}
