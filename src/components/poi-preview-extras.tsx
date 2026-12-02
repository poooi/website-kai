import {
  faCircleQuestion,
  faCompass,
  faGamepad,
  faLink,
  faPuzzlePiece,
  faWrench,
  faTv,
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { useState, type ReactNode } from 'react'
import { m } from '~/paraglide/messages'
import poiLogo from '~/assets/poi.svg?url'
import './poi-preview-extras.css'

// In port, plugin-prophet displays the current fleet. There is no enemy or
// result until a sortie starts (battle-view-area.tsx and ship-view/index.tsx).
export function PreviewProphet({
  ships,
}: {
  ships: readonly { name: string; hp: number; condition: number }[]
}) {
  return (
    <div className="preview-prophet">
      <div className="prophet-fleet-title">
        {m.previewFleetNumber({ number: 1 })}
      </div>
      <div className="prophet-fleet">
        {ships.map((ship) => (
          <div className="prophet-ship" key={ship.name}>
            <span>{ship.name}</span>
            <small>0</small>
            <div>
              <div className="prophet-health">
                {ship.hp} / {ship.hp}
                <b>★{ship.condition}</b>
              </div>
              <i />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// The demo loadout has Prophet installed in tab mode. The launcher occupies
// the content area beneath the main tabs, as in poi's PluginDrawer.
export function PreviewPluginDrawer({
  onSelect,
  onClose,
}: {
  onSelect: () => void
  onClose: () => void
}) {
  return (
    <div
      className="preview-plugin-launcher"
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose()
      }}
    >
      <button type="button" autoFocus onClick={onSelect}>
        <FontAwesomeIcon icon={faCompass} />
        {m.previewProphetName()}
      </button>
    </div>
  )
}

const groups = [
  [m.previewPrefGeneral, faWrench],
  [m.previewPrefGaming, faGamepad],
  [m.previewPrefDisplay, faTv],
  [m.previewPrefNetwork, faLink],
  [m.previewPrefPlugins, faPuzzlePiece],
  [m.previewPrefAbout, faCircleQuestion],
] as const
function Section({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="pref-section">
      {title && <h4>{title}</h4>}
      {children}
    </section>
  )
}
function Toggle({ label, on = false }: { label: string; on?: boolean }) {
  return (
    <label className="pref-switch">
      <input type="checkbox" defaultChecked={on} />
      {label}
    </label>
  )
}
function General() {
  return (
    <>
      <Section title={m.previewPrefBrowser()}>
        <div className="pref-row">
          <span>{m.previewPrefLanguage()}</span>
          <span className="pref-value">{m.language()}</span>
        </div>
        <label className="pref-row">
          {m.previewPrefCacheLimit()}{' '}
          <span>
            <input
              type="number"
              min={0}
              max={20480}
              defaultValue={640}
              aria-label={m.previewPrefCacheLimit()}
            />{' '}
            {m.previewPrefMegabytes()}
          </span>
        </label>
      </Section>
      <Section title={m.previewPrefCapture()}>
        <label className="pref-row">
          {m.previewPrefFormat()}{' '}
          <select defaultValue="PNG">
            <option>PNG</option>
            <option>JPEG</option>
          </select>
        </label>
      </Section>
    </>
  )
}
function Gaming() {
  return (
    <>
      <Section title={m.previewPrefNotify()}>
        <Toggle label={m.previewPrefNotifyEnabled()} on />
        <label className="pref-row">
          {m.previewPrefVolume()}{' '}
          <input
            type="range"
            aria-label={m.previewPrefVolume()}
            defaultValue={80}
          />
        </label>
      </Section>
      <Section title={m.previewPrefSortieCheck()}>
        <Toggle label={m.previewPrefShipSlots()} on />
        <Toggle label={m.previewPrefItemSlots()} on />
      </Section>
    </>
  )
}
function Display() {
  return (
    <>
      <Section title={m.previewPrefLook()}>
        <div className="pref-row">
          <span>{m.theme()}</span>
          <span className="pref-value pref-theme">
            <span className="light-only">{m.previewPrefLight()}</span>
            <span className="dark-only">{m.previewPrefDark()}</span>
          </span>
        </div>
        <Toggle label={m.previewPrefTransition()} on />
      </Section>
      <Section title={m.previewPrefFleet()}>
        <Toggle label={m.previewPrefDetails()} />
        <Toggle label={m.previewPrefPortraits()} />
      </Section>
    </>
  )
}
function Network() {
  const [proxy, setProxy] = useState('none')
  return (
    <Section title={m.previewPrefProxy()}>
      <label className="pref-row">
        {m.previewPrefType()}{' '}
        <select value={proxy} onChange={(e) => setProxy(e.target.value)}>
          {[
            ['none', m.previewPrefNoProxy()],
            ['http', m.previewPrefHttpProxy()],
            ['socks5', m.previewPrefSocksProxy()],
            ['pac', m.previewPrefPacFile()],
          ].map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
      </label>
      {proxy === 'none' ? (
        <p className="pref-note">{m.previewPrefDirect()}</p>
      ) : proxy === 'pac' ? (
        <label className="pref-row">
          {m.previewPrefPacAddress()}
          <input type="text" placeholder="https://…" />
        </label>
      ) : (
        <>
          <label className="pref-row">
            {m.previewPrefAddress()}
            <input type="text" defaultValue="127.0.0.1" />
          </label>
          <label className="pref-row">
            {m.previewPrefPort()}
            <input type="number" min={1} max={65535} defaultValue={1080} />
          </label>
        </>
      )}
    </Section>
  )
}
function Plugins() {
  return (
    <>
      <Section title={m.previewPrefInstalled()}>
        <div className="pref-plugin">
          <FontAwesomeIcon icon={faCompass} />
          <div>
            <b>{m.previewProphetName()}</b>
            <small>poi-plugin-prophet</small>
          </div>
        </div>
      </Section>
      <Section title={m.previewPrefPluginSettings()}>
        <Toggle label={m.previewPrefAutoSwitch()} on />
        <Toggle label={m.previewPrefUpdates()} on />
      </Section>
    </>
  )
}
function About() {
  return (
    <Section>
      <div className="pref-about">
        <img src={poiLogo} alt="" />
        <div>
          <strong>poi</strong>
          <small>12.0.1</small>
        </div>
      </div>
      <p>{m.previewPrefSummary()}</p>
      <div className="pref-links">
        <a href="https://github.com/poooi/poi">{m.github()} ↗</a>
        <a href="https://github.com/poooi/poi/wiki">{m.previewPrefGuide()} ↗</a>
      </div>
    </Section>
  )
}
const panes = [General, Gaming, Display, Network, Plugins, About] as const
export function PreviewSettings() {
  const [active, setActive] = useState(0)
  const Pane = panes[active]!
  return (
    <div className="preview-settings">
      <div
        className="pref-tabs"
        role="group"
        aria-label={m.previewPrefCategories()}
      >
        {groups.map(([label, icon], i) => (
          <button
            key={i}
            type="button"
            title={label()}
            aria-label={label()}
            aria-pressed={active === i}
            onClick={() => setActive(i)}
          >
            <FontAwesomeIcon icon={icon} />
            {active === i && label()}
          </button>
        ))}
      </div>
      <div className="pref-content" key={active}>
        <Pane />
      </div>
    </div>
  )
}
