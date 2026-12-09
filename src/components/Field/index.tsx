import { memo, useCallback, useMemo } from "react"
import Select from "../Select"
import type { RichOption } from "../../types"
import styles from './Field.module.css'
import { arNumFull, toLatinDigits, isArabicDigits } from "../../utils/conversion"

interface FieldComponentProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'> {
  value?: string
  unit?: string
  options?: RichOption[]
  currentOption?: string
  active?: boolean
  onFocus?: () => void
  onChange?: (value: string) => void
  onUnitChange?: (unit: string) => void

  ariaLabel?: string
  unitAriaLabel?: string
}

export default memo(function FieldComponent({
  value,
  unit,
  options,
  currentOption,
  active,
  onFocus,
  onChange,
  onUnitChange,
  className,

  ariaLabel,
  unitAriaLabel,
  ...props
}: FieldComponentProps) {

  const fieldClassName = useMemo(() => {
    return [
      styles.field,
      active ? styles.active : '',
      className
    ].join(' ')
  }, [active, className])

  const handleChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    if (onChange) {
      onChange(toLatinDigits(event.target.value))
    }
  }, [onChange])

  const handleUnitChange = useCallback((event: React.ChangeEvent<HTMLSelectElement>) => {
    if (onUnitChange) {
      onUnitChange(event.target.value)
    }
  }, [onUnitChange])

  const optionNodes = useMemo(() => {
    return options?.map(option => (
      <option key={option.value} value={option.value}>
        {option.symbol && <span className={'option-symbol'}>{option.symbol}</span>}
        {option.label}
      </option>
    ))
  }, [options])

  return (
    <div
      className={fieldClassName}
      onPointerDown={onFocus}
      {...props}
    >
      <input
        aria-label={ariaLabel}
        className={styles['value']}
        value={isArabicDigits() && value ? arNumFull(value) : value}
        onChange={handleChange}
        inputMode="none"
      />
      <span className={styles['unit-container']}>
        <span className={styles['input-value-hidden']}>{isArabicDigits() && value ? arNumFull(value) : value}</span>
        <span className={styles['unit']}>{unit}</span>
      </span>
      <Select
        aria-label={unitAriaLabel}
        containerClassName={styles['select-container']}
        className={styles['select']}
        value={currentOption}
        onChange={handleUnitChange}
        collapseArrow
      >
        {optionNodes}
      </Select>
    </div>
  )
}, () => false)
