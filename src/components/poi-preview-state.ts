import { atom } from 'jotai'

export type PreviewTab = 'overview' | 'fleet' | 'prophet' | 'settings'
export type PreviewProxy = 'none' | 'http' | 'socks5' | 'pac'
export type PreviewHighlight =
  null | 'status' | 'overview-core' | 'docks' | 'fleet' | 'settings' | 'plugins'

export const previewTabAtom = atom<PreviewTab>('overview')
export const previewDrawerAtom = atom(false)
export const previewFleetAtom = atom(0)
export const previewSettingsPaneAtom = atom(0)
export const previewProxyAtom = atom<PreviewProxy>('none')
export const previewMutedAtom = atom(false)
export const previewExpandedStatusAtom = atom(false)
export const previewLockedAtom = atom(true)
export const previewLogAtom = atom<string | null>(null)

export type PreviewPreset = {
  tab: PreviewTab
  drawer?: boolean
  fleet?: number
  settingsPane?: number
  proxy?: PreviewProxy
  expandedStatus?: boolean
  highlight: PreviewHighlight
  log?: string
}

export const applyPreviewPresetAtom = atom(
  null,
  (_get, set, preset: PreviewPreset) => {
    set(previewTabAtom, preset.tab)
    set(previewDrawerAtom, preset.drawer ?? false)
    if (preset.fleet !== undefined) set(previewFleetAtom, preset.fleet)
    if (preset.settingsPane !== undefined)
      set(previewSettingsPaneAtom, preset.settingsPane)
    if (preset.proxy !== undefined) set(previewProxyAtom, preset.proxy)
    set(previewExpandedStatusAtom, preset.expandedStatus ?? false)
    if (preset.log !== undefined) set(previewLogAtom, preset.log)
  },
)

export const resetPreviewStateAtom = atom(null, (_get, set) => {
  set(previewTabAtom, 'overview')
  set(previewDrawerAtom, false)
  set(previewFleetAtom, 0)
  set(previewSettingsPaneAtom, 0)
  set(previewProxyAtom, 'none')
  set(previewMutedAtom, false)
  set(previewExpandedStatusAtom, false)
  set(previewLockedAtom, true)
  set(previewLogAtom, null)
})

let previewModuleLoaded = false

export function isPoiPreviewLoaded() {
  return typeof document !== 'undefined' && previewModuleLoaded
}

export function markPoiPreviewLoaded() {
  if (typeof document !== 'undefined') {
    previewModuleLoaded = true
  }
}
