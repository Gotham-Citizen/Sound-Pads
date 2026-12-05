export interface Pad {
  id: number
  color: string
  on: boolean
  sound: string
  key: string | null
  label?: string
  isCustom?: boolean
}

export interface CustomPad extends Pad {
  label: string
  isCustom: true
}

export interface NewPadInput {
  label: string
  color: string
  key: string | null
  soundDataUrl: string
}
