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
import { useAtom } from 'jotai'
import { m } from '~/paraglide/messages'
import {
  PreviewSettings,
  PreviewProphet,
  PreviewPluginDrawer,
} from './poi-preview-extras'
import {
  previewDrawerAtom,
  previewFleetAtom,
  previewTabAtom,
  type PreviewHighlight,
  type PreviewTab,
} from './poi-preview-state'
import itemIcons from '~/assets/poi-preview-icons.webp'
import shipSilhouettes from '~/assets/poi-preview-silhouettes.webp'
import { cn } from '~/lib/utils'

const card =
  'min-h-0 min-w-0 rounded-[.24em] bg-white px-[.64em] py-[.36em] ring-1 ring-[#d6d9df] dark:bg-[#252a31] dark:ring-[#404854]'
const highlightRing =
  'ring-2 ring-(--poi-accent) ring-inset dark:ring-(--poi-accent)'
const slotRow = 'flex items-center gap-[.55em] text-[.87em] whitespace-nowrap'
const dockGrid =
  'docks grid grid-rows-[repeat(4,minmax(1.32em,1fr))] items-center'
const muted = 'text-[#5f6b7c] dark:text-[#bdc3cd]'
const pill =
  'ml-auto whitespace-nowrap rounded-[.25em] px-[.36em] py-[.08em] font-medium'
const bluePill = 'bg-(--poi-tag) text-(--poi-accent)'
const amber = 'bg-[#c8761929] text-[#aa620c] dark:text-[#ffb366]'
const quantity = 'rounded-[.18em] px-[.35em] py-[.15em] font-medium'
const questTitle = 'min-w-0 truncate border-l-[.25em] pl-[.4em]'
const gauge = 'col-span-2 block h-[.45em] rounded-[.2em] bg-[#238551]'
const fleetButton =
  'min-w-0 border-r border-black/15 leading-[1.25] text-white aria-pressed:brightness-80 aria-pressed:shadow-[inset_0_.12em_.3em_#0005]'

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

// Material and equipment artwork comes from poi/assets/svg/reconstructed.
function ItemIcon({ index, label }: { index: number; label: string }) {
  return (
    <i
      className="inline-block size-[1.45em] flex-none [background-size:1600%_100%] bg-no-repeat"
      aria-hidden="true"
      title={label}
      style={{
        backgroundImage: `url(${itemIcons})`,
        backgroundPositionX: `${(index / 15) * 100}%`,
      }}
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
      className="inline-block size-[1.5em] flex-none [background-size:3200%_200%] bg-no-repeat [background-position-y:50%]"
      style={{
        backgroundImage: `url(${itemIcons})`,
        backgroundPositionX: `${((16 + gear[item[0]].icon) / 31) * 100}%`,
      }}
    />
  )
}

// Four columns and two rows in the generated monochrome portrait sheet.
function ShipPortrait({
  frame,
  className,
}: {
  frame: number
  className: string
}) {
  return (
    <span
      className={cn(
        'block aspect-square max-w-full justify-self-center bg-[#465b6c] [mask-size:400%_200%] mask-no-repeat dark:bg-[#b4c3d0]',
        className,
      )}
      aria-hidden="true"
      style={{
        maskImage: `url(${shipSilhouettes})`,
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
      className={cn(
        'grid items-center',
        detailed
          ? 'min-h-[2.25em] grid-cols-[3.2em_minmax(0,1.3fr)_minmax(0,1.1fr)_.55fr_1.45fr] grid-rows-[1.2em_2em] gap-x-[.4em] border-b border-[#d6d9df] py-[.35em] dark:border-[#404854]'
          : 'min-h-0 grid-cols-[2.7em_minmax(0,1fr)_minmax(0,1.13fr)] gap-[.25em]',
      )}
      title={`${name} · Lv. ${level} · ${equipment.map(equipmentName).join(' / ')}`}
    >
      <ShipPortrait
        frame={frame}
        className={detailed ? 'row-span-2 h-full' : 'h-full max-h-[2.2em]'}
      />
      <div className={cn('min-w-0', detailed && 'row-span-2')}>
        <strong className="block truncate text-[.91em] font-semibold">
          {name}
        </strong>
        <small className={cn('block text-[.69em]', muted)}>Lv. {level}</small>
      </div>
      {detailed && (
        <div className={cn('col-start-3 col-end-6 text-[.78em]', muted)}>
          {tags[tag]()}　
          {tag === 'BBV' || tag === 'AV' || tag === 'CT'
            ? m.previewPanelSlow()
            : m.previewPanelFast()}
        </div>
      )}
      <div className="grid grid-cols-[1fr_auto] items-center gap-y-[.25em] text-[.86em] whitespace-nowrap">
        <span>
          {hp} / {hp}
        </span>
        <span
          className={cn(
            'text-[.91em] after:ml-[.16em] after:inline-block after:h-[.8em] after:w-[.5em] after:rounded-[.1em] after:align-baseline',
            condition >= 50 ? 'after:bg-[#ffc940]' : 'after:bg-[#a2a8ae]',
          )}
        >
          {condition}
        </span>
        <i className={gauge} />
      </div>
      {detailed && (
        <>
          <div className="grid gap-[.32em]">
            <i className={gauge} />
            <i className={gauge} />
          </div>
          <div className="flex items-center justify-around">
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
    <div className={detailed ? undefined : 'flex h-full flex-col'}>
      <div
        className={cn(
          'mt-[.05em] mb-[.25em] grid grid-cols-[repeat(4,1fr)_.75fr]',
          detailed && 'text-[1.02em]',
        )}
      >
        {roman.map((n, i) => (
          <button
            type="button"
            key={n}
            className={cn(
              fleetButton,
              'bg-[#2d72d2] first:rounded-l-[.22em] first:bg-[#238551] nth-4:rounded-r-[.22em]',
              detailed ? 'py-[.4em]' : 'py-[.1em]',
            )}
            aria-label={m.previewFleetNumber({ number: i + 1 })}
            aria-pressed={selected === i}
            onClick={() => onSelect(i)}
          >
            {detailed ? m.previewFleetNumber({ number: i + 1 }) : n}
          </button>
        ))}
        <button
          type="button"
          className={cn(
            fleetButton,
            'ml-[.4em] rounded-[.22em] bg-[#238551]',
            detailed ? 'py-[.4em]' : 'py-[.1em]',
          )}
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
            <div className="flex justify-between gap-[.2em] py-[.5em]">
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
                <div key={label} className="text-[.9em] whitespace-nowrap">
                  <small className={cn('block text-[.82em]', muted)}>
                    {label}
                  </small>
                  {value}
                </div>
              ))}
            </div>
          ) : (
            <div className="flex min-h-[1.85em] items-center justify-around text-[.93em] whitespace-nowrap">
              <span>{fleet.stats[0]()}</span>
              <span>
                {m.previewPanelAirPower()} {fleet.stats[1]}
              </span>
              <span>
                {m.previewPanelLos()} {fleet.stats[2]}
              </span>
            </div>
          )}
          <div
            className={
              detailed
                ? 'flex flex-col gap-[.25em]'
                : 'grid min-h-0 flex-1 grid-rows-6 gap-[.12em]'
            }
          >
            {fleet.ships.map((s) => (
              <ShipRow key={s[1]} ship={s} detailed={detailed} />
            ))}
          </div>
        </>
      ) : (
        <div className="py-[.45em]">
          <strong>[6] {m.previewPanelCentralWaters()}</strong>
          {[1, 2, 3].map((n, i) => (
            <div
              key={n}
              className="grid grid-cols-[auto_1fr_auto] items-center gap-[.3em] py-[.45em]"
            >
              <FontAwesomeIcon icon={faPlaneDeparture} />
              <span>{m.previewPanelSquadron({ number: n })}</span>
              <b>
                {i === 0 ? m.previewPanelDefense() : m.previewPanelStandby()}
              </b>
              <small className={cn('col-start-2 col-end-4', muted)}>
                18 / 18
              </small>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function DockPanels({ highlighted = false }: { highlighted?: boolean }) {
  const dockCard = cn(
    card,
    'transition-shadow duration-200',
    highlighted && highlightRing,
  )
  return (
    <div className="grid min-w-0 grid-rows-[repeat(2,minmax(max-content,8fr))_minmax(max-content,6fr)_minmax(max-content,10fr)] gap-[.35em]">
      <div
        className={cn(dockCard, dockGrid)}
        aria-label={m.previewPanelDocking()}
      >
        {[m.previewPanelYuudachi(), m.previewPanelYukikaze()].map((name, i) => (
          <div key={name} className={slotRow}>
            <ShipPortrait className="h-[1.3em] flex-none" frame={i ? 6 : 4} />
            <span className="min-w-0 truncate">{name}</span>
            <b
              className={cn(
                pill,
                i
                  ? 'bg-[#23855122] text-[#238551] dark:text-[#71cf98]'
                  : bluePill,
              )}
            >
              {i ? '00:00:29' : '01:29:59'}
            </b>
          </div>
        ))}
        {[1, 2].map((n) => (
          <div key={n} className={slotRow}>
            <FontAwesomeIcon className={cn('w-[1.3em]', muted)} icon={faLock} />
            {m.previewPanelLocked()}
          </div>
        ))}
      </div>
      <div
        className={cn(dockCard, dockGrid)}
        aria-label={m.previewPanelConstruction()}
      >
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className={slotRow}>
            <FontAwesomeIcon
              className={cn('w-[1.3em]', muted)}
              icon={faInbox}
            />
            {m.previewPanelEmpty()}
          </div>
        ))}
      </div>
      <div
        className={cn(dockCard, 'flex flex-col justify-around')}
        aria-label={m.previewPanelExpedition()}
      >
        {expeditions.map(([id, name, time]) => (
          <div key={id} className={slotRow}>
            <span className="min-w-0 truncate">
              {id} - {name()}
            </span>
            <b className={cn(pill, bluePill)}>{time}</b>
          </div>
        ))}
      </div>
      <div
        className={cn(dockCard, 'flex flex-col gap-[.5em] pt-[.6em]')}
        aria-label={m.previewPanelQuest()}
      >
        <div className={slotRow}>
          <span className={cn(questTitle, 'border-[#e65b59]')}>
            Bd1 - {m.previewPanelDailyQuest()}
          </span>
          <b className={cn(pill, 'bg-(--poi-bg)', muted)}>
            {m.previewPanelInProgress()}
          </b>
        </div>
        <div className={slotRow}>
          <span className={cn(questTitle, 'border-[#db943f]')}>
            Bw1 - {m.previewPanelWeeklyQuest()}
          </span>
          <b className={cn(pill, amber)}>55 / 78</b>
        </div>
        {[1, 2, 3].map((i) => (
          <div key={i} className={slotRow}>
            <span className={cn(questTitle, 'border-[#d3d9df]')}>
              {m.previewPanelEmptyQuest()}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function PoiPreviewPanel({
  onLog,
  highlight = null,
  onInteract,
}: {
  onLog: (text: string) => void
  highlight?: PreviewHighlight
  onInteract?: () => void
}) {
  const [tab, setTab] = useAtom(previewTabAtom)
  const [drawer, setDrawer] = useAtom(previewDrawerAtom)
  const [fleet, setFleet] = useAtom(previewFleetAtom)
  function selectTab(id: PreviewTab) {
    onInteract?.()
    setDrawer(false)
    setTab(id)
  }
  function selectFleet(id: number) {
    onInteract?.()
    setFleet(id)
    if (id === 4) onLog(m.previewPanelAirbaseLog())
  }
  const overviewCoreHighlight = highlight === 'overview-core' && highlightRing
  return (
    <div className="poi-client-panel flex min-h-0 min-w-0 flex-col bg-(--poi-bg) font-[Ubuntu,'Helvetica_Neue',Helvetica,Arial,'Microsoft_YaHei',sans-serif] text-[.9em] leading-[1.3] text-(--poi-fg) tabular-nums [&_button]:cursor-pointer [&_button:focus-visible]:outline-[.18em] [&_button:focus-visible]:outline-offset-[-.18em] [&_button:focus-visible]:outline-(--poi-accent) [&_button:focus-visible]:outline-solid">
      <div
        className="grid flex-none grid-cols-[2fr_2fr_2.6fr_.8fr_1fr] gap-[.6em] px-[.6em]"
        role="group"
        aria-label={m.previewPanelPanel()}
      >
        {tabs.map(([id, label, icon], i) => (
          <button
            type="button"
            key={id}
            className="flex h-[2.65em] min-w-0 items-center justify-center gap-[.45em] border-b-[.18em] border-transparent text-[1.14em] whitespace-nowrap hover:text-(--poi-accent) aria-expanded:text-(--poi-accent) aria-pressed:border-current aria-pressed:text-(--poi-accent)"
            aria-label={label()}
            title={label()}
            aria-expanded={id === 'plugins' ? drawer : undefined}
            aria-pressed={id === 'plugins' ? undefined : tab === id}
            onClick={() => {
              if (id === 'plugins') {
                onInteract?.()
                setDrawer(!drawer)
              } else {
                selectTab(id)
              }
            }}
          >
            <FontAwesomeIcon
              icon={id === 'plugins' && drawer ? faXmark : icon}
            />
            {i < 3 && label()}
          </button>
        ))}
      </div>
      <div className="relative min-h-0 flex-1 overflow-hidden">
        <div
          className="h-full [scrollbar-width:none] overflow-auto overscroll-contain px-[.62em] pt-[.2em] pb-[.4em] inert:opacity-40"
          key={tab}
          inert={drawer || undefined}
        >
          {tab === 'overview' && (
            <div className="grid h-full grid-cols-2 grid-rows-[auto_minmax(0,1fr)] gap-[.35em]">
              <div
                className={cn(
                  card,
                  'col-span-2 flex min-h-[2.45em] flex-nowrap items-center gap-[.42em] overflow-hidden text-[.82em] whitespace-nowrap transition-shadow duration-200',
                  overviewCoreHighlight,
                )}
              >
                <span>
                  Lv. 119　{m.previewPanelAdmiral()}{' '}
                  <b className={cn(quantity, 'bg-(--poi-bg)')}>
                    {m.previewPanelRank()}
                  </b>
                </span>
                <span>
                  {m.previewPanelShips()}:{' '}
                  <b className={cn(quantity, 'bg-(--poi-bg)')}>314 / 320</b>
                </span>
                <span>
                  {m.previewPanelEquip()}:{' '}
                  <b className={cn(quantity, amber)}>1388 / 1397</b>
                </span>
                <FontAwesomeIcon className="ml-auto" icon={faMagnifyingGlass} />
                <FontAwesomeIcon icon={faCalendar} />
              </div>
              <div className="grid min-w-0 grid-rows-[minmax(0,8fr)_minmax(0,24fr)] gap-[.35em]">
                <div
                  className={cn(
                    card,
                    'materials grid grid-cols-2 content-evenly transition-shadow duration-200',
                    overviewCoreHighlight,
                  )}
                  aria-label={m.previewPanelMaterials()}
                >
                  {materials.map(([i, name, value]) => (
                    <span
                      key={i}
                      title={name()}
                      className="grid grid-cols-[1.45em_6ch] items-center justify-center gap-[.5em] text-[.94em]"
                    >
                      <ItemIcon index={i} label={name()} />
                      {value}
                    </span>
                  ))}
                </div>
                <div
                  className={cn(
                    card,
                    'transition-shadow duration-200',
                    overviewCoreHighlight,
                  )}
                >
                  <FleetView selected={fleet} onSelect={selectFleet} />
                </div>
              </div>
              <DockPanels highlighted={highlight === 'docks'} />
            </div>
          )}
          {tab === 'fleet' && (
            <div
              className={cn(
                card,
                'min-h-full px-[.65em] py-[.5em] transition-shadow duration-200',
                highlight === 'fleet' && highlightRing,
              )}
            >
              <FleetView detailed selected={fleet} onSelect={selectFleet} />
            </div>
          )}
          {tab === 'settings' && (
            <div
              className={cn(
                'h-full rounded-[.28em] transition-shadow duration-200',
                highlight === 'settings' && highlightRing,
              )}
            >
              <PreviewSettings onInteract={onInteract} />
            </div>
          )}
          {tab === 'prophet' && (
            <div
              className={cn(
                'h-full rounded-[.28em] transition-shadow duration-200',
                highlight === 'plugins' && highlightRing,
              )}
            >
              <PreviewProphet
                ships={fleets[0]!.ships.map(([name, , , , hp, condition]) => ({
                  name: name(),
                  hp,
                  condition,
                }))}
              />
            </div>
          )}
        </div>
        {drawer && (
          <PreviewPluginDrawer
            onSelect={() => selectTab('prophet')}
            onClose={() => {
              onInteract?.()
              setDrawer(false)
            }}
          />
        )}
      </div>
    </div>
  )
}
