import { memo, useCallback, useMemo } from "react"
import { useTranslation } from "react-i18next"
import { Keys } from "../../utils/keyboard"
import { arNum, isArabicDigits } from "../../utils/conversion"
import type { KeyboardConfiguration, KeyInfo } from "../../types"
import styles from './Keyboard.module.css'

interface KeyboardComponentProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onKeyPress'> {
  configuration?: KeyboardConfiguration
  onKeyPress?: (key: KeyInfo) => void
}

export default memo(function KeyboardComponent({
  className,
  configuration,
  onKeyPress,
  ...props
}: KeyboardComponentProps) {

  const { t } = useTranslation(['common'])

  const { showDecimalSeparator = true, showChangeSign = true } = configuration || {}

  const handleKeyPress = useCallback((event: React.MouseEvent<HTMLButtonElement>) => {
    const index = event.currentTarget.dataset.index
    if (index && onKeyPress) {
      onKeyPress(Keys[parseInt(index)])
    }
  }, [onKeyPress])

  const backspaceIcon = useMemo(() => (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      style={{ width: '1.5em', height: '1.5em', display: 'block', margin: '0 auto' }}
    >
      <path
        d="M9 5h9.5A2.5 2.5 0 0 1 21 7.5v9a2.5 2.5 0 0 1-2.5 2.5H9L3.2 12.6a.9.9 0 0 1 0-1.2L9 5Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="m11.5 9.5 5 5m0-5-5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  ), [])

  const placeholder = useMemo(() => {
    return <span></span>
  }, [])

  const keys = useMemo(() => {
    return Keys.map((key, index) => {
      const { type, value, label, ariaLabel } = key
      if (value === 'decimalSeparator' && !showDecimalSeparator) return placeholder
      if (value === 'changeSign' && !showChangeSign) return placeholder
      const actualAriaLabel = ariaLabel ? t(ariaLabel) : label ?? value
      return (
        <button
          type="button"
          aria-label={isArabicDigits() && actualAriaLabel ? arNum(actualAriaLabel) : (actualAriaLabel ?? label ?? value)}
          key={`${type}-${value}`}
          onClick={handleKeyPress}
          data-index={index}
        >{value === 'backspace' ? backspaceIcon : isArabicDigits() ? arNum(label ?? value) : (label ?? value)}</button>
      )
    })
  }, [backspaceIcon, handleKeyPress, placeholder, showChangeSign, showDecimalSeparator, t])

  const keyboardClassName = useMemo(() => {
    return [
      styles.keyboard,
      className
    ].join(' ')
  }, [className])

  return (
    <div
      {...props}
      dir="ltr"
      className={keyboardClassName}
    >
      {placeholder}
      {keys}
    </div>
  )
})
