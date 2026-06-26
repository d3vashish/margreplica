export type KeyboardScope =
  | 'global'
  | 'shell'
  | 'menu'
  | 'grid'
  | 'popup'
  | 'dialog'
  | 'letter-menu'
  | 'list'
  | 'form'
  | 'report-grid'

export interface HotkeyBinding {
  key: string
  ctrl?: boolean
  alt?: boolean
  shift?: boolean
  scope: KeyboardScope | KeyboardScope[]
  action: () => void
  description?: string
}

export interface FieldNavigationMap {
  fields: string[]
  currentIndex: number
}
