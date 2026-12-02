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
import './poi-preview.css'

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
    <div
      className="poi-preview page-enter"
      role="group"
      aria-label={`poi · ${m.kanColleBrowser()}`}
      data-os={os}
    >
      <div className="poi-preview-window">
        {!mac && (
          <div className="poi-preview-menu" aria-hidden="true">
            <i /> poi <span>{m.previewMenuView()}</span>
            <span>{m.theme()}</span>
            <span>{m.previewMenuHelp()}</span>
            <div>
              <Minus />
              <Square />
              <X />
            </div>
          </div>
        )}
        <div className="poi-preview-body">
          <div className="poi-preview-game">
            <PoiPreviewGame mac={mac} />
            <div className="poi-preview-status">
              <button
                type="button"
                title={m.previewDeveloperTools()}
                aria-label={m.previewDeveloperTools()}
                onClick={() =>
                  setLog(
                    m.previewDemoAction({ action: m.previewDeveloperTools() }),
                  )
                }
              >
                <Terminal />
              </button>
              <button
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
                    type="button"
                    aria-label={m.previewShotFolder()}
                    title={m.previewShotFolder()}
                    onClick={() =>
                      setLog(
                        m.previewDemoAction({ action: m.previewShotFolder() }),
                      )
                    }
                  >
                    <Images />
                  </button>
                  <button
                    type="button"
                    aria-label={m.previewAutoFit()}
                    title={m.previewAutoFit()}
                    onClick={() => setLog(m.previewFitted())}
                  >
                    <Maximize />
                  </button>
                  <button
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
                type="button"
                title={m.previewMore()}
                aria-label={m.previewMore()}
                aria-expanded={expanded}
                onClick={() => setExpanded(!expanded)}
              >
                {expanded ? <ChevronLeft /> : <ChevronRight />}
              </button>
              <span role="status" title={log}>
                {log}
              </span>
              <b>{m.previewInPort()}</b>
            </div>
          </div>
          <PoiPreviewPanel onLog={setLog} />
        </div>
      </div>
    </div>
  )
}
