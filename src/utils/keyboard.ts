import { DecimalSeparator } from "./conversion"
import type { KeyInfo } from "../types"

export const Keys = [{
  value: 'clear',
  type: 'special',
  label: 'CE',
  ariaLabel: 'clear'
}, {
  value: 'backspace',
  type: 'special',
  label: '⌫',
  ariaLabel: 'backspace'
}, {
  value: '7',
  type: 'numerical'
}, {
  value: '8',
  type: 'numerical'
}, {
  value: '9',
  type: 'numerical'
}, {
  value: '4',
  type: 'numerical'
}, {
  value: '5',
  type: 'numerical'
}, {
  value: '6',
  type: 'numerical'
}, {
  value: '1',
  type: 'numerical'
}, {
  value: '2',
  type: 'numerical'
}, {
  value: '3',
  type: 'numerical'
}, {
  value: 'changeSign',
  type: 'special',
  label: '±',
  ariaLabel: 'change sign'
}, {
  value: '0',
  type: 'numerical'
}, {
  value: 'decimalSeparator',
  type: 'special',
  label: DecimalSeparator,
  ariaLabel: 'decimal point'
}] as const as KeyInfo[]
