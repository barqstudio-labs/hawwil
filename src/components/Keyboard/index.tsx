import { memo, useCallback, useMemo } from "react"
import { useTranslation } from "react-i18next"
import { Keys } from "../../utils/keyboard"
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
          aria-label={actualAriaLabel ?? label ?? value}
          key={`${type}-${value}`}
          onClick={handleKeyPress}
          data-index={index}
        >{label ?? value}</button>
      )
    })
  }, [handleKeyPress, placeholder, showChangeSign, showDecimalSeparator, t])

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
