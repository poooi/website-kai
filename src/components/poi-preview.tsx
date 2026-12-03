import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Folder,
  Images,
  LockKeyhole,
  Maximize,
  Minus,
  RefreshCw,
  Square,
  Terminal,
  UnlockKeyhole,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { useAtom } from 'jotai'

import poiMonochrome from '~/assets/poi_monochrome.svg?url'
import poiMonochromeDark from '~/assets/poi_monochrome_dark.svg?url'
import { OS } from '~/lib/target'
import { m } from '~/paraglide/messages'
import { PoiPreviewGame } from './poi-preview-game'
import { PoiPreviewPanel } from './poi-preview-panel'
import { PoiPreviewFrame } from './poi-preview-frame'
import {
  markPoiPreviewLoaded,
  previewExpandedStatusAtom,
  previewLockedAtom,
  previewLogAtom,
  previewMutedAtom,
  type PreviewHighlight,
} from './poi-preview-state'

markPoiPreviewLoaded()

const statusButton =
  'grid min-w-[1.55em] cursor-pointer place-items-center self-stretch hover:bg-(--poi-tag) hover:text-(--poi-accent) aria-pressed:bg-(--poi-tag) aria-pressed:text-(--poi-accent)'

export function PoiPreview({
  os,
  highlight = null,
  onInteract,
  animateEntry = true,
}: {
  os: OS
  highlight?: PreviewHighlight
  onInteract?: () => void
  animateEntry?: boolean
}) {
  const mac = os === OS.macos
  const [muted, setMuted] = useAtom(previewMutedAtom)
  const [expanded, setExpanded] = useAtom(previewExpandedStatusAtom)
  const [locked, setLocked] = useAtom(previewLockedAtom)
  const [storedLog, setStoredLog] = useAtom(previewLogAtom)
  const log =
    storedLog ??
    `${m.previewDataReceived()}: POST /kcsapi/api_req_member/set_friendly_request`
  const setLog = (next: string) => {
    onInteract?.()
    setStoredLog(next)
  }
  const SoundIcon = muted ? VolumeX : Volume2

  return (
    <PoiPreviewFrame
      mac={mac}
      label={`poi · ${m.kanColleBrowser()}`}
      animateEntry={animateEntry}
      statusHighlighted={highlight === 'status'}
      menu={
        <>
          <img
            src={poiMonochrome}
            alt=""
            className="size-[1.4em] dark:hidden"
          />
          <img
            src={poiMonochromeDark}
            alt=""
            className="hidden size-[1.4em] dark:block"
          />{' '}
          poi <span>{m.previewMenuView()}</span>
          <span>{m.theme()}</span>
          <span>{m.previewMenuHelp()}</span>
          <div className="ml-auto flex items-center [&_svg]:box-content [&_svg]:px-[1.1em]">
            <Minus />
            <Square />
            <X />
          </div>
        </>
      }
      game={<PoiPreviewGame mac={mac} />}
      panel={
        <PoiPreviewPanel
          onLog={setLog}
          highlight={highlight}
          onInteract={onInteract}
        />
      }
      status={
        <>
          <button
            className={statusButton}
            type="button"
            title={m.previewDeveloperTools()}
            aria-label={m.previewDeveloperTools()}
            onClick={() =>
              setLog(m.previewDemoAction({ action: m.previewDeveloperTools() }))
            }
          >
            <Terminal />
          </button>
          <button
            className={statusButton}
            type="button"
            title={m.previewScreenshot()}
            aria-label={m.previewScreenshot()}
            onClick={() =>
              setLog(m.previewDemoAction({ action: m.previewScreenshot() }))
            }
          >
            <Camera />
          </button>
          <button
            className={statusButton}
            type="button"
            title={m.previewMute()}
            aria-label={m.previewMute()}
            aria-pressed={muted}
            onClick={() => {
              setMuted(!muted)
              setLog(muted ? m.previewSoundOn() : m.previewSoundOff())
            }}
          >
            <SoundIcon />
          </button>
          {expanded && (
            <>
              <button
                className={statusButton}
                type="button"
                aria-label={m.previewCacheFolder()}
                title={m.previewCacheFolder()}
                onClick={() =>
                  setLog(
                    m.previewDemoAction({ action: m.previewCacheFolder() }),
                  )
                }
              >
                <Folder />
              </button>
              <button
                className={statusButton}
                type="button"
                aria-label={m.previewShotFolder()}
                title={m.previewShotFolder()}
                onClick={() =>
                  setLog(m.previewDemoAction({ action: m.previewShotFolder() }))
                }
              >
                <Images />
              </button>
              <button
                className={statusButton}
                type="button"
                aria-label={m.previewAutoFit()}
                title={m.previewAutoFit()}
                onClick={() => setLog(m.previewFitted())}
              >
                <Maximize />
              </button>
              <button
                className={statusButton}
                type="button"
                aria-label={m.previewLockPanel()}
                title={m.previewLockPanel()}
                aria-pressed={locked}
                onClick={() => {
                  setLocked(!locked)
                  setLog(locked ? m.previewUnlocked() : m.previewLocked())
                }}
              >
                {locked ? <LockKeyhole /> : <UnlockKeyhole />}
              </button>
              <button
                className={statusButton}
                type="button"
                aria-label={m.previewRefreshGame()}
                title={m.previewRefreshGame()}
                onClick={() => setLog(m.previewRefreshed())}
              >
                <RefreshCw />
              </button>
            </>
          )}
          <button
            className={statusButton}
            type="button"
            title={m.previewMore()}
            aria-label={m.previewMore()}
            aria-expanded={expanded}
            onClick={() => {
              onInteract?.()
              setExpanded(!expanded)
            }}
          >
            {expanded ? <ChevronLeft /> : <ChevronRight />}
          </button>
          <span
            className="flex-1 truncate text-center text-[0.78em]"
            role="status"
            title={log}
          >
            {log}
          </span>
          <b className="border-l border-(--poi-edge) pl-[0.55em] text-[0.8em] font-medium">
            {m.previewInPort()}
          </b>
        </>
      }
    />
  )
}
