import {
  faBars,
  faCalendar,
  faChevronDown,
  faCompass,
  faGear,
  faHouse,
  faInbox,
  faLock,
  faMagnifyingGlass,
  faPlaneDeparture,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { useState } from 'react'
import { m } from '~/paraglide/messages'
import {
  PreviewSettings,
  PreviewProphet,
  PreviewPluginDrawer,
} from './poi-preview-extras'
import './poi-preview-panel.css'

type Equipment = readonly [type: keyof typeof gear, improvement?: string]
type Ship = readonly [
  name: () => string,
  portrait: number,
  tag: keyof typeof tags,
  level: number,
  hp: number,
  condition: number,
  equipment: readonly Equipment[],
]
type Fleet = {
  stats: readonly [() => string, string, string]
  ships: readonly Ship[]
}

// Equipment icon indices follow api_mst_slotitem.api_type[3].
const gear = {
  gunD: { name: m.previewPanelGunD, icon: 0 },
  gun152Ni: { name: m.previewPanelGun152Ni, icon: 1 },
  gun152: { name: m.previewPanelGun152, icon: 1 },
  gun41: { name: m.previewPanelGun41, icon: 2 },
  torpedo: { name: m.previewPanelTorpedo, icon: 3 },
  midgetC: { name: m.previewPanelKoHyotekiC, icon: 3 },
  midget: { name: m.previewPanelKoHyoteki, icon: 3 },
  sonar3: { name: m.previewPanelSonar3, icon: 4 },
  sonar4: { name: m.previewPanelSonar4, icon: 4 },
  depthCharge: { name: m.previewPanelDepthCharge, icon: 5 },
  zuiunKai: { name: m.previewPanelZuiunKai, icon: 6 },
  zuiun12: { name: m.previewPanelZuiun12, icon: 6 },
  recon: { name: m.previewPanelReconPlane, icon: 6 },
  kyofu: { name: m.previewPanelKyofu, icon: 7 },
  landingCraft: { name: m.previewPanelLandingCraft, icon: 8 },
  drum: { name: m.previewPanelDrum, icon: 9 },
  s51: { name: () => 'S-51J', icon: 10 },
  radar: { name: m.previewPanelRadar, icon: 11 },
  mk30: { name: () => '5-inch Mk.30', icon: 12 },
} as const
function equipmentName([type, improvement]: Equipment) {
  return [gear[type].name(), improvement].filter(Boolean).join(' ')
}

const fleets: readonly Fleet[] = [
  {
    stats: [m.previewPanelSlow, '106+', '10.0'],
    ships: [
      [
        m.previewPanelKazagumo,
        0,
        'DD',
        117,
        38,
        49,
        [['gunD', '★+10'], ['torpedo', '★+10'], ['radar']],
      ],
      [
        m.previewPanelKashima,
        1,
        'CT',
        173,
        46,
        93,
        [['gun152Ni', '★+9'], ['sonar3', '★+10'], ['depthCharge']],
      ],
      [
        m.previewPanelHyuuga,
        2,
        'BBV',
        130,
        86,
        100,
        [['gun41', '★+9'], ['zuiunKai', '>>'], ['s51']],
      ],
      [
        m.previewPanelKiso,
        3,
        'CL',
        38,
        42,
        100,
        [['gun152', '★+6'], ['midgetC'], ['recon']],
      ],
      [
        m.previewPanelSamuel,
        4,
        'DD',
        88,
        27,
        87,
        [['mk30'], ['sonar4', '★+10'], ['depthCharge']],
      ],
      [
        m.previewPanelNisshin,
        5,
        'AV',
        94,
        49,
        98,
        [['zuiun12', '>>'], ['kyofu', '>>'], ['midget']],
      ],
    ],
  },
  {
    stats: [m.previewPanelFast, '0', '2.4'],
    ships: [
      [
        m.previewPanelMutsuki,
        6,
        'DD',
        96,
        27,
        85,
        [['landingCraft', '★+10'], ['landingCraft'], ['landingCraft']],
      ],
      [
        m.previewPanelKisaragi,
        7,
        'DD',
        96,
        27,
        85,
        [['landingCraft', '★+10'], ['landingCraft'], ['landingCraft']],
      ],
      [
        m.previewPanelSatsuki,
        4,
        'DD',
        96,
        28,
        85,
        [['landingCraft', '★+6'], ['landingCraft'], ['landingCraft']],
      ],
      [
        m.previewPanelFumizuki,
        0,
        'DD',
        96,
        28,
        85,
        [['landingCraft'], ['landingCraft'], ['landingCraft']],
      ],
    ],
  },
  {
    stats: [m.previewPanelFast, '0', '5.1'],
    ships: [
      [
        m.previewPanelAbukuma,
        5,
        'CL',
        99,
        45,
        85,
        [['landingCraft', '★+10'], ['drum'], ['drum']],
      ],
      [
        m.previewPanelKinu,
        1,
        'CL',
        99,
        46,
        85,
        [['landingCraft', '★+10'], ['drum'], ['drum']],
      ],
      [
        m.previewPanelKasumi,
        4,
        'DD',
        99,
        31,
        85,
        [['landingCraft'], ['drum'], ['drum']],
      ],
      [
        m.previewPanelOoshio,
        7,
        'DD',
        98,
        31,
        85,
        [['landingCraft'], ['drum'], ['drum']],
      ],
    ],
  },
  {
    stats: [m.previewPanelSlow, '0', '4.6'],
    ships: [
      [
        m.previewPanelYuubari,
        2,
        'CL',
        99,
        43,
        85,
        [['landingCraft', '★+10'], ['drum'], ['drum']],
      ],
      [
        m.previewPanelArashio,
        6,
        'DD',
        98,
        31,
        85,
        [['landingCraft'], ['drum'], ['drum']],
      ],
      [
        m.previewPanelMichishio,
        0,
        'DD',
        98,
        31,
        85,
        [['landingCraft'], ['drum'], ['drum']],
      ],
      [
        m.previewPanelArare,
        3,
        'DD',
        97,
        31,
        85,
        [['landingCraft'], ['drum'], ['drum']],
      ],
    ],
  },
]

const materials = [
  [0, m.previewPanelFuel, '286328'],
  [2, m.previewPanelSteel, '299999'],
  [1, m.previewPanelAmmo, '299952'],
  [3, m.previewPanelBauxite, '228973'],
  [4, m.previewPanelBurner, '2954'],
  [6, m.previewPanelDevelop, '1192'],
  [5, m.previewPanelBucket, '2556'],
  [7, m.previewPanelImprove, '34'],
] as const
const expeditions = [
  [11, m.previewPanelExpBauxite, '04:34:44'],
  [21, m.previewPanelExpNorthern, '01:54:26'],
  [38, m.previewPanelExpTokyo, '02:29:13'],
] as const
const tabs = [
  ['overview', m.previewPanelOverview, faHouse],
  ['fleet', m.previewPanelFleet, faBars],
  ['prophet', m.previewProphetName, faCompass],
  ['plugins', m.previewPanelPluginDrawer, faChevronDown],
  ['settings', m.previewPanelSettings, faGear],
] as const
const tags = {
  DD: m.previewPanelDestroyer,
  CT: m.previewPanelTrainingCruiser,
  BBV: m.previewPanelAviationBattleship,
  CL: m.previewPanelLightCruiser,
  AV: m.previewPanelSeaplaneTender,
}
const roman = ['I', 'II', 'III', 'IV'] as const
type Tab = Exclude<(typeof tabs)[number][0], 'plugins'>

// Material and equipment artwork comes from poi/assets/svg/reconstructed.
function ItemIcon({ index, label }: { index: number; label: string }) {
  return (
    <i
      className="item-icon"
      aria-hidden="true"
      title={label}
      style={{ backgroundPositionX: `${(index / 15) * 100}%` }}
    />
  )
}

// Slot icon IDs in the order drawn into the second half of the strip. The
// names are the demo loadout; the classification is api_mst_slotitem.api_type[3].
function EquipmentIcon({ item }: { item: Equipment }) {
  return (
    <i
      title={equipmentName(item)}
      aria-hidden="true"
      className="item-icon equipment-icon"
      style={{
        backgroundPositionX: `${((16 + gear[item[0]].icon) / 31) * 100}%`,
      }}
    />
  )
}

// Four columns and two rows in the generated monochrome portrait sheet.
function ShipPortrait({ frame }: { frame: number }) {
  return (
    <span
      className="ship-portrait"
      aria-hidden="true"
      style={{
        maskPosition: `${((frame % 4) / 3) * 100}% ${Math.floor(frame / 4) * 100}%`,
      }}
    />
  )
}

function ShipRow({ ship, detailed }: { ship: Ship; detailed: boolean }) {
  const [shipName, frame, tag, level, hp, condition, equipment] = ship
  const name = shipName()
  return (
    <div
      className={detailed ? 'ship-row detailed' : 'ship-row'}
      title={`${name} · Lv. ${level} · ${equipment.map(equipmentName).join(' / ')}`}
    >
      <ShipPortrait frame={frame} />
      <div className="ship-name">
        <strong>{name}</strong>
        <small>Lv. {level}</small>
      </div>
      {detailed && (
        <div className="ship-type">
          {tags[tag]()}　
          {tag === 'BBV' || tag === 'AV' || tag === 'CT'
            ? m.previewPanelSlow()
            : m.previewPanelFast()}
        </div>
      )}
      <div className="ship-values">
        <span>
          {hp} / {hp}
        </span>
        <span className={condition >= 50 ? 'morale sparkle' : 'morale'}>
          {condition}
        </span>
        <i className="hp" />
      </div>
      {detailed && (
        <>
          <div className="supply">
            <i />
            <i />
          </div>
          <div className="equipment">
            {equipment.map((item, i) => (
              <EquipmentIcon key={i} item={item} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

function FleetView({
  detailed = false,
  selected,
  onSelect,
}: {
  detailed?: boolean
  selected: number
  onSelect: (i: number) => void
}) {
  const fleet = fleets[selected]
  return (
    <div className="fleet-content">
      <div className="fleet-buttons">
        {roman.map((n, i) => (
          <button
            type="button"
            key={n}
            aria-label={m.previewFleetNumber({ number: i + 1 })}
            aria-pressed={selected === i}
            onClick={() => onSelect(i)}
          >
            {detailed ? m.previewFleetNumber({ number: i + 1 }) : n}
          </button>
        ))}
        <button
          type="button"
          aria-label={m.previewPanelAirbase()}
          aria-pressed={selected === 4}
          onClick={() => onSelect(4)}
        >
          <FontAwesomeIcon icon={faPlaneDeparture} />
        </button>
      </div>
      {fleet ? (
        <>
          {detailed ? (
            <div className="full-stats">
              {[
                [m.previewPanelSpeed(), fleet.stats[0]()],
                [
                  m.previewPanelLevel(),
                  fleet.ships.reduce((sum, s) => sum + s[3], 0),
                ],
                [m.previewPanelFirepower(), [342, 215, 280, 263][selected]],
                [m.previewPanelAsw(), [329, 208, 268, 241][selected]],
                [m.previewPanelAa(), [314, 188, 204, 196][selected]],
                [m.previewPanelAirPower(), fleet.stats[1]],
                [m.previewPanelLos(), fleet.stats[2]],
                [
                  selected
                    ? m.previewPanelExpedition()
                    : m.previewPanelResting(),
                  selected ? expeditions[selected - 1]?.[2] : '00:00:00',
                ],
              ].map(([label, value]) => (
                <div key={label}>
                  <small>{label}</small>
                  {value}
                </div>
              ))}
            </div>
          ) : (
            <div className="mini-stats">
              <span>{fleet.stats[0]()}</span>
              <span>
                {m.previewPanelAirPower()} {fleet.stats[1]}
              </span>
              <span>
                {m.previewPanelLos()} {fleet.stats[2]}
              </span>
            </div>
          )}
          <div className="ship-list">
            {fleet.ships.map((s) => (
              <ShipRow key={s[1]} ship={s} detailed={detailed} />
            ))}
          </div>
        </>
      ) : (
        <div className="landbase">
          <strong>[6] {m.previewPanelCentralWaters()}</strong>
          {[1, 2, 3].map((n, i) => (
            <div key={n}>
              <FontAwesomeIcon icon={faPlaneDeparture} />
              <span>{m.previewPanelSquadron({ number: n })}</span>
              <b>
                {i === 0 ? m.previewPanelDefense() : m.previewPanelStandby()}
              </b>
              <small>18 / 18</small>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function DockPanels() {
  return (
    <div className="overview-column dock-column">
      <div className="panel-card docks" aria-label={m.previewPanelDocking()}>
        {[m.previewPanelYuudachi(), m.previewPanelYukikaze()].map((name, i) => (
          <div key={name}>
            <ShipPortrait frame={i ? 6 : 4} />
            <span>{name}</span>
            <b className={i ? 'pill green' : 'pill'}>
              {i ? '00:00:29' : '01:29:59'}
            </b>
          </div>
        ))}
        {[1, 2].map((n) => (
          <div key={n}>
            <FontAwesomeIcon icon={faLock} />
            {m.previewPanelLocked()}
          </div>
        ))}
      </div>
      <div
        className="panel-card docks"
        aria-label={m.previewPanelConstruction()}
      >
        {[1, 2, 3, 4].map((i) => (
          <div key={i}>
            <FontAwesomeIcon icon={faInbox} />
            {m.previewPanelEmpty()}
          </div>
        ))}
      </div>
      <div
        className="panel-card expeditions"
        aria-label={m.previewPanelExpedition()}
      >
        {expeditions.map(([id, name, time]) => (
          <div key={id}>
            <span>
              {id} - {name()}
            </span>
            <b className="pill">{time}</b>
          </div>
        ))}
      </div>
      <div className="panel-card quests" aria-label={m.previewPanelQuest()}>
        <div>
          <span>Bd1 - {m.previewPanelDailyQuest()}</span>
          <b className="pill grey">{m.previewPanelInProgress()}</b>
        </div>
        <div>
          <span>Bw1 - {m.previewPanelWeeklyQuest()}</span>
          <b className="pill amber">55 / 78</b>
        </div>
        {[1, 2, 3].map((i) => (
          <div key={i}>
            <span>{m.previewPanelEmptyQuest()}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function PoiPreviewPanel({ onLog }: { onLog: (text: string) => void }) {
  const [tab, setTab] = useState<Tab>('overview')
  const [drawer, setDrawer] = useState(false)
  const [fleet, setFleet] = useState(0)
  function selectTab(id: Tab) {
    setDrawer(false)
    setTab(id)
  }
  function selectFleet(id: number) {
    setFleet(id)
    if (id === 4) onLog(m.previewPanelAirbaseLog())
  }
  return (
    <div className="poi-client-panel">
      <div
        className="panel-tabs"
        role="group"
        aria-label={m.previewPanelPanel()}
      >
        {tabs.map(([id, label, icon], i) => (
          <button
            type="button"
            key={id}
            aria-label={label()}
            title={label()}
            aria-expanded={id === 'plugins' ? drawer : undefined}
            aria-pressed={id === 'plugins' ? undefined : tab === id}
            onClick={() =>
              id === 'plugins' ? setDrawer(!drawer) : selectTab(id)
            }
          >
            <FontAwesomeIcon
              icon={id === 'plugins' && drawer ? faXmark : icon}
            />
            {i < 3 && label()}
          </button>
        ))}
      </div>
      <div className="panel-page">
        <div className="panel-scroll" key={tab} inert={drawer || undefined}>
          {tab === 'overview' && (
            <div className="overview-grid">
              <div className="panel-card admiral">
                <span>
                  Lv. 119　{m.previewPanelAdmiral()}{' '}
                  <b>{m.previewPanelRank()}</b>
                </span>
                <span>
                  {m.previewPanelShips()}: <b>314 / 320</b>
                </span>
                <span>
                  {m.previewPanelEquip()}: <b className="amber">1388 / 1397</b>
                </span>
                <FontAwesomeIcon icon={faMagnifyingGlass} />
                <FontAwesomeIcon icon={faCalendar} />
              </div>
              <div className="overview-column main-column">
                <div
                  className="panel-card materials"
                  aria-label={m.previewPanelMaterials()}
                >
                  {materials.map(([i, name, value]) => (
                    <span key={i} title={name()}>
                      <ItemIcon index={i} label={name()} />
                      {value}
                    </span>
                  ))}
                </div>
                <div className="panel-card fleet">
                  <FleetView selected={fleet} onSelect={selectFleet} />
                </div>
              </div>
              <DockPanels />
            </div>
          )}
          {tab === 'fleet' && (
            <div className="panel-card fleet-detail">
              <FleetView detailed selected={fleet} onSelect={selectFleet} />
            </div>
          )}
          {tab === 'settings' && <PreviewSettings />}
          {tab === 'prophet' && (
            <PreviewProphet
              ships={fleets[0]!.ships.map(([name, , , , hp, condition]) => ({
                name: name(),
                hp,
                condition,
              }))}
            />
          )}
        </div>
        {drawer && (
          <PreviewPluginDrawer
            onSelect={() => selectTab('prophet')}
            onClose={() => setDrawer(false)}
          />
        )}
      </div>
    </div>
  )
}
