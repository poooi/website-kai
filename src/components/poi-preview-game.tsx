import harborDawn from '~/assets/poi-preview-harbor-dawn.webp'
import harborDusk from '~/assets/poi-preview-harbor-dusk.webp'
import harborNight from '~/assets/poi-preview-harbor-night.webp'
import harborDay from '~/assets/poi-preview-harbor.webp'
import itemIcons from '~/assets/poi-preview-icons.webp'
import portCommands from '~/assets/poi-preview-port-commands.webp'
import secretary from '~/assets/poi-preview-secretary.webp'
import { PoiPortClock, usePortTime } from './poi-port-clock'

// These isolated command emblems come from the game in the poooi/poi README.
// https://user-images.githubusercontent.com/3816900/58731579-ae9fb480-8421-11e9-8a28-f7002f84c0ae.png
const commandSprite =
  'absolute bg-size-[60cqw_30cqw] bg-no-repeat drop-shadow-[0.15cqw_0.28cqw_0.18cqw_#19140888]'
const commandSpriteStyle = { backgroundImage: `url(${portCommands})` }

// Each position locates a command in the room and selects its tile from the atlas.
const commands = [
  ['編成', 'left-[18.8cqw] top-[2.2cqw] size-[12cqw] bg-position-[0_0]'],
  ['補給', 'left-[3.8cqw] top-[12.95cqw] size-[12cqw] bg-position-[-12cqw_0]'],
  ['改装', 'left-[33.65cqw] top-[13.1cqw] size-[12cqw] bg-position-[-24cqw_0]'],
  ['入渠', 'left-[9.65cqw] top-[30.45cqw] size-[12cqw] bg-position-[0_-12cqw]'],
  [
    '工廠',
    'left-[28.05cqw] top-[30.55cqw] size-[12cqw] bg-position-[-12cqw_-12cqw]',
  ],
  [
    '出撃',
    'left-[14.25cqw] top-[15.05cqw] w-[21cqw] h-[17.5cqw] bg-position-[-24cqw_-12cqw]',
  ],
] as const

const portLinks = [
  ['戦績表示'],
  ['友軍艦隊', '‐ 支援艦隊要請 ‐'],
  ['図鑑表示'],
  ['アイテム'],
  ['模様替え'],
  ['任務'],
] as const

const instrumentRim =
  'absolute z-[1] flex items-center justify-center border-[0.12cqw] border-[#d4b16f] shadow-[0_0.16cqw_0.2cqw_#0009]'

function Stock({ id, value }: { id: number; value: number }) {
  return (
    <span className="inline-flex items-center gap-[0.3cqw]">
      <i
        className="size-[1.8cqw] flex-none bg-size-[1600%_100%] bg-center bg-no-repeat"
        style={{
          backgroundImage: `url(${itemIcons})`,
          backgroundPositionX: `${((id - 1) * 100) / 15}%`,
        }}
      />
      {value}
    </span>
  )
}

function PortHud() {
  const label =
    "font-[family-name:'Yu_Mincho','Noto_Serif_CJK_JP',serif] text-[1.65cqw] leading-[normal] font-bold text-[#66b3b4] not-italic"
  return (
    <div className="kc-header relative z-[2] bg-[#201f1f] leading-none whitespace-nowrap tabular-nums">
      <div className="absolute top-0 right-0 h-[0.65cqw] w-[65%] bg-[linear-gradient(#f9e08e,#9e782f_42%,#72afb3_55%,#82b7b8)] [clip-path:polygon(0_0,100%_0,100%_100%,2.5%_100%)]" />
      <div className="kc-command-strip flex h-[3.7cqw] items-center justify-between pt-[0.6cqw] pr-[0.65cqw] pl-[14.5cqw] text-[1.85cqw] shadow-[inset_0_-0.16cqw_0.17cqw_#7cadab] [&>span]:ml-[1.05cqw]">
        <b className="flex-1 text-[1.65cqw] font-bold">提督</b>
        <span>
          <em className={label}>艦隊司令部Lv.</em>119{' '}
          <small className="text-[1.45cqw]">[大将]</small>
        </span>
        <span>
          <em className={label}>艦娘</em> 314
        </span>
        <span>
          <em className={label}>装備</em>{' '}
          <strong className="font-medium text-[#fbc645]">1388</strong>
        </span>
        <Stock id={6} value={1192} />
        <Stock id={7} value={2556} />
        <Stock id={8} value={34} />
      </div>
      <div className="flex h-[4.9cqw] border-b-[0.15cqw] border-[#dfcb80] bg-[linear-gradient(#585857,#373637_20%,#232223)] pl-[13.4cqw]">
        <div className="flex flex-1 items-stretch font-[family-name:'Yu_Mincho','Noto_Serif_CJK_JP','Songti_SC',serif] text-[1.87cqw] leading-none font-bold text-shadow-[0.08cqw_0.14cqw_0.15cqw_#090909]">
          {portLinks.map(([text, subtitle]) => (
            <span
              key={text}
              className="flex flex-1 flex-col items-center justify-center gap-[0.12cqw] border-r-[0.13cqw] border-[#191819] shadow-[0.1cqw_0_0.1cqw_#ffffff38] last:text-[#d6ffff] last:text-shadow-[0_0_0.6cqw_#8fe6f0]"
            >
              {text}
              {subtitle && <small className="text-[0.89cqw]">{subtitle}</small>}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-2 items-center gap-x-[0.8cqw] py-[0.2cqw] pr-[0.55cqw] pl-[0.85cqw] text-[1.85cqw]">
          <Stock id={1} value={286328} />
          <Stock id={3} value={299999} />
          <Stock id={2} value={299952} />
          <Stock id={4} value={228973} />
        </div>
      </div>
    </div>
  )
}

function harborBackground(now: Date | null) {
  if (!now) return undefined
  const hour = now.getHours()
  if (hour < 5 || hour >= 20) return `url(${harborNight})`
  if (hour < 8) return `url(${harborDawn})`
  if (hour < 17) return `url(${harborDay})`
  return `url(${harborDusk})`
}

export function PoiPreviewGame({ mac }: { mac: boolean }) {
  const now = usePortTime()
  const backgroundImage = harborBackground(now)
  return (
    <div
      className="poi-game-scene @container relative flex aspect-5/3 w-full flex-col overflow-hidden bg-[#262523] font-[family-name:Arial,'Yu_Gothic',sans-serif] text-white"
      lang="ja"
      aria-hidden="true"
    >
      {mac && (
        <div className="poi-preview-lights absolute top-[1.15cqw] left-[1.25cqw] z-[4] flex gap-[0.65cqw] *:size-[1.4cqw] *:rounded-[50%] *:border-[0.1cqw] *:border-[#0002]">
          <i className="bg-[#ff6058]" />
          <i className="bg-[#ffbd2e]" />
          <i className="bg-[#28c941]" />
        </div>
      )}
      <PortHud />
      <span
        className={`${commandSprite} top-0 left-0 z-[3] h-[15cqw] w-[14.5cqw] bg-position-[-45cqw_0]`}
        style={commandSpriteStyle}
      >
        <span className="sr-only">母港</span>
      </span>
      <div
        className="kc-stage relative isolate flex-1 bg-[#ac9875] bg-cover bg-top bg-no-repeat"
        style={backgroundImage ? { backgroundImage } : undefined}
      >
        <img
          className="kc-secretary pointer-events-none absolute top-[1%] right-[4%] h-[113%] w-auto"
          src={secretary}
          alt=""
          width="512"
          height="768"
          decoding="async"
        />
        <div className="kc-compass-menu absolute inset-0 z-[1]">
          {commands.map(([name, position]) => (
            <span
              key={name}
              className={`kc-gear ${commandSprite} ${position}`}
              style={commandSpriteStyle}
            >
              <span className="sr-only">{name}</span>
            </span>
          ))}
        </div>
        <PoiPortClock now={now} />
        <span
          className={`${instrumentRim} bottom-[0.85cqw] left-[45%] gap-[0.55cqw] rounded-[2cqw] bg-[linear-gradient(#807964,#4c433c)] py-[0.12cqw] pr-[1.7cqw] pl-[0.25cqw] font-[family-name:'Yu_Mincho',serif] text-[1.32cqw] leading-[1.2] font-bold`}
        >
          <i className="size-[1.8cqw] rounded-[50%] border-[0.2cqw] border-[#c9e7db] bg-[radial-gradient(circle_at_37%_35%,white,#75cbd3_42%,#35767c_65%)]" />
          表示
        </span>
        <span
          className={`${instrumentRim} right-[1.25cqw] bottom-[1.8cqw] size-[3.6cqw] rounded-[50%] bg-[radial-gradient(circle_at_35%_35%,#75bbc0,#28656b)] font-[family-name:Georgia,serif] text-[2.7cqw] leading-none`}
        >
          ⚙
        </span>
        <div className="absolute right-0 bottom-0 h-[0.9cqw] w-[58%] bg-[linear-gradient(#fbe59b,#a78437_25%,#55999e_45%,#74b4bb)] [clip-path:polygon(3%_0,100%_0,100%_100%,0_100%)]" />
      </div>
    </div>
  )
}
