import React, { memo, type SelectHTMLAttributes, useMemo, useRef } from "react"
import styles from './Select.module.css'

interface SelectComponentProps extends SelectHTMLAttributes<HTMLSelectElement> {
  containerClassName?: string
  containerStyle?: React.CSSProperties
  arrowClassName?: string
  arrowStyle?: React.CSSProperties
  collapseArrow?: boolean
  labelFor?: string
}

export default memo(function SelectComponent({
  containerClassName,
  containerStyle,
  arrowClassName,
  arrowStyle,
  collapseArrow,
  
  value,
  className,
  children,
  onChange,
  ...rest
}: SelectComponentProps) {
  const actualClassName = useMemo(() => {
    return [styles.select, className].filter(Boolean).join(' ')
  }, [className])

  const hasRichOptions = useMemo(() => {
    return React.Children.toArray(children).some(child => {
      if (React.isValidElement(child)) {
        const element = child as React.ReactElement<{ children?: React.ReactNode }>
        return React.Children.toArray(element.props.children).some((optionChild: React.ReactNode) => {
          if (React.isValidElement(optionChild)) {
            const opt = optionChild as React.ReactElement & { props: { className?: string } }
            return opt.props.className?.includes('option-symbol')
          }
          return false
        })
      }
      return false
    })
  }, [children])

  const selectRef = useRef<HTMLSelectElement | null>(null)

  return (
    <select
      ref={selectRef}
      className={[actualClassName, hasRichOptions ? styles['rich-picker'] : ''].filter(Boolean).join(' ')}
      onChange={onChange}
      value={value}
      {...rest}
    >
      { /* @ts-expect-error JSX child used intentionally */ (
        <button className={styles['select-button']}><selectedcontent></selectedcontent></button>
      ) }
      {React.Children.toArray(children)}
    </select>
  )
})
