import secretary from '~/assets/poi-preview-secretary.webp'
import { PoiPortClock } from './poi-port-clock'
import './poi-preview-game.css'

const commands = [
  ['formation', '編成'],
  ['supply', '補給'],
  ['refit', '改装'],
  ['repair', '入渠'],
  ['factory', '工廠'],
  ['sortie', '出撃'],
] as const

function Stock({ id, value }: { id: number; value: number }) {
  return (
    <span className="kc-stock">
      <i style={{ backgroundPositionX: `${((id - 1) * 100) / 15}%` }} />
      {value}
    </span>
  )
}

function PortHud() {
  return (
    <div className="kc-header">
      <div className="kc-command-strip">
        <b>提督</b>
        <span>
          <em>艦隊司令部Lv.</em>119 <small>[大将]</small>
        </span>
        <span>
          <em>艦娘</em> 314
        </span>
        <span>
          <em>装備</em> <strong>1388</strong>
        </span>
        <Stock id={6} value={1192} />
        <Stock id={7} value={2556} />
        <Stock id={8} value={34} />
      </div>
      <div className="kc-harbor-strip">
        <div className="kc-menu-links">
          <span>戦績表示</span>
          <span>
            友軍艦隊<small>‐ 支援艦隊要請 ‐</small>
          </span>
          <span>図鑑表示</span>
          <span>アイテム</span>
          <span>模様替え</span>
          <span>
            任務<small>クエスト</small>
          </span>
        </div>
        <div className="kc-resources">
          <Stock id={1} value={286328} />
          <Stock id={3} value={299999} />
          <Stock id={2} value={299952} />
          <Stock id={4} value={228973} />
        </div>
      </div>
    </div>
  )
}

export function PoiPreviewGame({ mac }: { mac: boolean }) {
  return (
    <div className="poi-game-scene" lang="ja" aria-hidden="true">
      {mac && (
        <div className="poi-preview-lights">
          <i />
          <i />
          <i />
        </div>
      )}
      <PortHud />
      <span className="kc-boko-badge">
        <span className="sr-only">母港</span>
      </span>
      <div className="kc-stage">
        <img
          className="kc-secretary"
          src={secretary}
          alt=""
          width="512"
          height="768"
          decoding="async"
        />
        <div className="kc-compass-menu">
          {commands.map(([id, label]) => (
            <span key={id} className={`kc-gear kc-${id}`}>
              <span className="sr-only">{label}</span>
            </span>
          ))}
        </div>
        <PoiPortClock />
        <span className="kc-display">
          <i />
          表示
        </span>
        <span className="kc-port-settings">⚙</span>
      </div>
    </div>
  )
}
