import type { ReactNode } from 'react'

import { cn } from '~/lib/utils'

type Props = {
  mac: boolean
  label?: string
  menu?: ReactNode
  game?: ReactNode
  status?: ReactNode
  panel?: ReactNode
  statusHighlighted?: boolean
  animateEntry?: boolean
}

// The lazy fallback uses the same frame so the surrounding layout stays put.
export function PoiPreviewFrame({
  mac,
  label,
  menu,
  game,
  status,
  panel,
  statusHighlighted = false,
  animateEntry = true,
}: Props) {
  return (
    <div
      className={cn(
        'poi-preview @container w-full [--poi-accent:#215db0] [--poi-bg:#f6f7f9] [--poi-edge:#5f6b7c30] [--poi-fg:#1c2127] [--poi-muted:#5f6b7c] [--poi-panel:#fff] [--poi-tag:#d5e8f4] dark:[--poi-accent:#8abbff] dark:[--poi-bg:#2f343c] dark:[--poi-edge:#ffffff33] dark:[--poi-fg:#f5f8fa] dark:[--poi-muted:#bdc9d5] dark:[--poi-panel:oklch(from_#5f6b7c_calc(l_*_0.54)_calc(c_*_0.481)_h)] dark:[--poi-tag:#3b506a]',
        label ? (animateEntry ? 'page-enter' : undefined) : 'invisible',
      )}
      role={label ? 'group' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <div
        className={cn(
          'poi-preview-window overflow-hidden border border-(--poi-edge) bg-(--poi-bg) text-[1.32cqw]/[1.25] text-(--poi-fg) tabular-nums shadow-[0_2cqw_5cqw_-1.5cqw_#14212470,0_0.5cqw_1.3cqw_#14212430] select-none @max-[490px]:text-[clamp(10px,2.8cqw,13px)] [&_button:focus-visible]:outline-2 [&_button:focus-visible]:-outline-offset-2 [&_button:focus-visible]:outline-(--poi-accent) [&_svg]:size-[1em] [&_svg]:flex-none',
          mac
            ? 'rounded-[0.95em] [font-family:-apple-system,system-ui,sans-serif]'
            : "rounded-[0.45em] [font-family:'Segoe_UI',system-ui,sans-serif]",
        )}
      >
        {!mac && (
          <div
            className="flex h-[2em] items-center gap-[1.25em] border-b border-(--poi-edge) bg-(--poi-panel) pl-[0.6em]"
            aria-hidden="true"
          >
            {menu}
          </div>
        )}
        <div className="grid grid-cols-[60%_40%] @max-[490px]:grid-cols-1 [&>.poi-client-panel]:min-h-0 [&>.poi-client-panel]:[contain:size] @max-[490px]:[&>.poi-client-panel]:h-[28em]">
          <div className="flex min-w-0 flex-col bg-[#14181c]">
            {game ?? <div className="aspect-[5/3]" />}
            <div
              className={cn(
                'mt-auto flex h-[2em] min-w-0 items-center gap-[0.65em] bg-(--poi-panel) px-[0.6em] text-[0.86em] text-(--poi-muted) transition-shadow duration-200',
                statusHighlighted && 'ring-2 ring-(--poi-accent) ring-inset',
              )}
            >
              {status}
            </div>
          </div>
          {panel ?? <div className="poi-client-panel text-[0.9em]" />}
        </div>
      </div>
    </div>
  )
}
