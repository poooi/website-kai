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
import { useState } from 'react'

import { OS } from '~/lib/target'
import { m } from '~/paraglide/messages'
import { PoiPreviewGame } from './poi-preview-game'
import { PoiPreviewPanel } from './poi-preview-panel'
import { PoiPreviewFrame } from './poi-preview-frame'

const statusButton =
  'grid min-w-[1.55em] cursor-pointer place-items-center self-stretch hover:bg-(--poi-tag) hover:text-(--poi-accent) aria-pressed:bg-(--poi-tag) aria-pressed:text-(--poi-accent)'

export function PoiPreview({ os }: { os: OS }) {
  const mac = os === OS.macos
  const [muted, setMuted] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [locked, setLocked] = useState(true)
  const [log, setLog] = useState(
    () =>
      `${m.previewDataReceived()}: POST /kcsapi/api_req_member/set_friendly_request`,
  )
  const SoundIcon = muted ? VolumeX : Volume2

  return (
    <PoiPreviewFrame
      mac={mac}
      label={`poi · ${m.kanColleBrowser()}`}
      menu={
        <>
          <i className="size-[1.4em] bg-[url('../assets/poi_monochrome.svg')] bg-contain bg-center bg-no-repeat dark:bg-[url('../assets/poi_monochrome_dark.svg')]" />{' '}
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
      panel={<PoiPreviewPanel onLog={setLog} />}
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
            onClick={() => setExpanded(!expanded)}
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
