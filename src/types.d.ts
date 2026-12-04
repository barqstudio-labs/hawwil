
export type KeyType = 'numerical' | 'special'

export interface KeyInfo {
  value: string
  type: KeyType
  label?: string
  ariaLabel?: string
}

export interface KeyboardConfiguration {
  showDecimalSeparator?: boolean
  showChangeSign?: boolean
}

export interface ConversionType {
  name: string
  options: string[]
  keyboardConfiguration?: KeyboardConfiguration
}

export interface Option {
  value: string
  label: string
}
export interface RichOption extends Option {
  symbol?: string
}

export type CurrencyType = {
  code: string
  name: string
  symbol: string
  symbol_native: string
  decimal_digits: number
}
