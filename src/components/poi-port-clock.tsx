import { useEffect, useLayoutEffect, useState } from 'react'

const twoDigits = (value: number) => String(value).padStart(2, '0')

let hasReadLocalTime = false
const useIsomorphicLayoutEffect =
  typeof document === 'undefined' ? useEffect : useLayoutEffect

export function usePortTime(fixedTime?: Date) {
  const [now, setNow] = useState<Date | null>(() =>
    typeof document !== 'undefined' && hasReadLocalTime ? new Date() : null,
  )

  useIsomorphicLayoutEffect(() => {
    if (fixedTime) return
    let timer: number
    const sync = () => {
      window.clearTimeout(timer)
      if (document.hidden) return
      const current = new Date()
      hasReadLocalTime = true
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
  }, [fixedTime])

  return fixedTime ?? now
}

export function PoiPortClock({ now }: { now: Date | null }) {
  return (
    <div className="kc-clock absolute bottom-[1.4cqw] left-[1.5cqw] z-[1] text-[3.65cqw] leading-[1.04] tracking-[-0.09cqw] text-shadow-[0_0.12cqw_0.32cqw_#160f0c,0_0_0.8cqw_#160f0caa]">
      <small className="mb-[0.3cqw] block text-[2.35cqw]">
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
