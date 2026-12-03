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
import { useAtom } from 'jotai'
import type { ReactNode } from 'react'
import { m } from '~/paraglide/messages'
import poiLogo from '~/assets/poi.svg?url'
import {
  previewProxyAtom,
  previewSettingsPaneAtom,
  type PreviewProxy,
} from './poi-preview-state'

// In port, plugin-prophet displays the current fleet. There is no enemy or
// result until a sortie starts (battle-view-area.tsx and ship-view/index.tsx).
export function PreviewProphet({
  ships,
}: {
  ships: readonly { name: string; hp: number; condition: number }[]
}) {
  return (
    <div className="flex h-full min-h-0 flex-col px-[0.66em] py-[0.35em] [container:prophet/size]">
      <div className="w-[48%] text-right leading-[2.65] [@container_prophet_(min-height:25em)_and_(max-aspect-ratio:5/3)]:order-1">
        {m.previewFleetNumber({ number: 1 })}
      </div>
      <div className="w-1/2 px-[0.4em] [@container_prophet_(min-height:25em)_and_(max-aspect-ratio:5/3)]:w-full">
        {ships.map((ship) => (
          <div
            className="mb-[0.33em] grid min-h-[2.5em] grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-[0.4em]"
            key={ship.name}
          >
            <span className="truncate text-[1.18em]">{ship.name}</span>
            <small className="text-(--poi-muted)">0</small>
            <div>
              <div className="flex items-center justify-between text-[0.88em] whitespace-nowrap">
                {ship.hp} / {ship.hp}
                <b className="font-medium text-[var(--panel-amber,#9f701a)]">
                  ★{ship.condition}
                </b>
              </div>
              <i className="block h-[0.62em] rounded-[1em] border border-[#30404d30] bg-[#49a674] bg-[repeating-linear-gradient(90deg,transparent_0_calc(25%_-_1px),#294b35_25%)]" />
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
      className="absolute inset-[0.65em] z-2 overflow-auto rounded-[0.65em] bg-(--poi-panel) p-[0.45em] shadow-[0_0_0_1px_var(--poi-edge),0_0.25em_0.5em_#0003]"
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose()
      }}
    >
      <button
        className="flex h-[6em] w-1/3 cursor-pointer flex-col items-center justify-center gap-[0.5em] rounded-[0.3em] text-(--poi-fg) hover:bg-(--poi-tag)"
        type="button"
        autoFocus
        onClick={onSelect}
      >
        <FontAwesomeIcon icon={faCompass} className="size-[2em]" />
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
    <section className="mb-[0.55em] rounded-[0.32em] border border-(--poi-edge) bg-(--poi-panel) px-[0.85em] pt-[0.62em] pb-[0.45em]">
      {title && (
        <h4 className="mb-[0.2em] text-[1.05em] leading-[1.4] font-[650]">
          {title}
        </h4>
      )}
      {children}
    </section>
  )
}
const settingRow =
  'flex min-h-[2.25em] items-center justify-between gap-[0.65em] [&+label]:border-t [&+label]:border-[color-mix(in_srgb,var(--poi-edge)_55%,transparent)]'
const settingField =
  'rounded-[0.28em] border border-(--poi-edge) bg-(--poi-bg) px-[0.45em] py-[0.17em] text-inherit'
function Toggle({ label, on = false }: { label: string; on?: boolean }) {
  return (
    <label className={`${settingRow} cursor-pointer`}>
      <input
        className="relative order-1 block h-[1.05em] w-[2em] flex-none cursor-pointer appearance-none rounded-[1em] bg-(--poi-muted) after:absolute after:inset-y-[0.15em] after:left-[0.15em] after:aspect-square after:rounded-full after:bg-white checked:bg-[#2d72d2] checked:after:right-[0.15em] checked:after:left-auto"
        type="checkbox"
        defaultChecked={on}
      />
      {label}
    </label>
  )
}
function General() {
  return (
    <>
      <Section title={m.previewPrefBrowser()}>
        <div className={settingRow}>
          <span>{m.previewPrefLanguage()}</span>
          <span className="text-(--poi-muted)">{m.language()}</span>
        </div>
        <label className={settingRow}>
          {m.previewPrefCacheLimit()}{' '}
          <span className="shrink-0 whitespace-nowrap">
            <input
              className={`${settingField} w-[4.2em]`}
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
        <label className={settingRow}>
          {m.previewPrefFormat()}{' '}
          <select
            className={`${settingField} max-w-[65%] appearance-auto`}
            defaultValue="PNG"
          >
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
        <label className={settingRow}>
          {m.previewPrefVolume()}{' '}
          <input
            className="w-[45%] accent-(--poi-accent)"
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
        <div className={settingRow}>
          <span>{m.theme()}</span>
          <span className="text-(--poi-muted)">
            <span className="dark:hidden">{m.previewPrefLight()}</span>
            <span className="hidden dark:inline">{m.previewPrefDark()}</span>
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
  const [proxy, setProxy] = useAtom(previewProxyAtom)
  return (
    <Section title={m.previewPrefProxy()}>
      <label className={settingRow}>
        {m.previewPrefType()}{' '}
        <select
          className={`${settingField} max-w-[65%] appearance-auto`}
          value={proxy}
          onChange={(e) => setProxy(e.target.value as PreviewProxy)}
        >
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
        <p className="mt-[0.45em] mb-[0.65em] text-(--poi-muted)">
          {m.previewPrefDirect()}
        </p>
      ) : proxy === 'pac' ? (
        <label className={settingRow}>
          {m.previewPrefPacAddress()}
          <input
            className={`${settingField} max-w-[65%] min-w-0`}
            type="text"
            placeholder="https://…"
          />
        </label>
      ) : (
        <>
          <label className={settingRow}>
            {m.previewPrefAddress()}
            <input
              className={`${settingField} max-w-[65%] min-w-0`}
              type="text"
              defaultValue="127.0.0.1"
            />
          </label>
          <label className={settingRow}>
            {m.previewPrefPort()}
            <input
              className={`${settingField} w-[4.2em]`}
              type="number"
              min={1}
              max={65535}
              defaultValue={1080}
            />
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
        <div className="flex items-center gap-[0.7em] py-[0.5em]">
          <FontAwesomeIcon
            icon={faCompass}
            className="text-[1.8em] text-(--poi-accent)"
          />
          <div>
            <b>{m.previewProphetName()}</b>
            <small className="block text-[0.88em] text-(--poi-muted)">
              poi-plugin-prophet
            </small>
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
      <div className="flex items-center gap-[0.7em]">
        <img className="size-[3.75em]" src={poiLogo} alt="" />
        <div>
          <strong className="text-[1.85em] leading-[1.1]">poi</strong>
          <small className="block text-[0.88em] text-(--poi-muted)">
            12.0.1
          </small>
        </div>
      </div>
      <p className="mt-[0.45em] mb-[0.65em]">{m.previewPrefSummary()}</p>
      <div className="flex items-center gap-[1.5em] pt-[0.3em] pb-[0.5em] text-(--poi-accent)">
        <a href="https://github.com/poooi/poi">{m.github()} ↗</a>
        <a href="https://github.com/poooi/poi/wiki">{m.previewPrefGuide()} ↗</a>
      </div>
    </Section>
  )
}
const panes = [General, Gaming, Display, Network, Plugins, About] as const
export function PreviewSettings({ onInteract }: { onInteract?: () => void }) {
  const [active, setActive] = useAtom(previewSettingsPaneAtom)
  const Pane = panes[active]!
  return (
    <div className="flex h-full min-h-0 flex-col text-[clamp(10.5px,1.55cqw,13px)] leading-[1.45] text-(--poi-fg)">
      <div
        className="flex flex-none items-stretch border-b border-(--poi-edge)"
        role="group"
        aria-label={m.previewPrefCategories()}
      >
        {groups.map(([label, icon], i) => (
          <button
            key={i}
            className="flex h-[2.45em] min-w-0 flex-1 cursor-pointer items-center justify-center gap-[0.38em] whitespace-nowrap text-(--poi-muted) hover:bg-(--poi-tag) aria-pressed:max-w-[55%] aria-pressed:flex-[0_1_auto] aria-pressed:border-b-[0.2em] aria-pressed:border-current aria-pressed:px-[0.55em] aria-pressed:text-(--poi-accent)"
            type="button"
            title={label()}
            aria-label={label()}
            aria-pressed={active === i}
            onClick={() => {
              onInteract?.()
              setActive(i)
            }}
          >
            <FontAwesomeIcon icon={icon} />
            {active === i && label()}
          </button>
        ))}
      </div>
      <div
        className="min-h-0 flex-1 [scrollbar-width:thin] overflow-auto px-[0.32em] py-[0.55em]"
        key={active}
      >
        <Pane />
      </div>
    </div>
  )
}
