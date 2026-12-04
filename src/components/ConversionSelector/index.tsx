import { memo, useMemo } from "react"
import { useTranslation } from "react-i18next"
import Select from "../Select"
import { ConversionTypes } from "../../utils/conversion"
import { getConversionPreferences } from "../../utils/preferences"
import type { ConversionType } from "../../types"

interface ConvertionSelectorProps {
  className?: string
  value: ConversionType
  onChange: (conversion: ConversionType, unitFrom: string, unitTo: string) => void
}

export default memo(function ConvertionSelector({
  className,
  value,
  onChange
}: ConvertionSelectorProps) {

  const { t } = useTranslation(['common', 'units'])

  const optionNodes = useMemo(() => {
    return ConversionTypes.map(conversion => (
      <option key={conversion.name} value={conversion.name}>{t(conversion.name, { ns: 'units' })}</option>
    ))
  }, [t])

  return (
    <Select
      containerClassName={className}
      aria-label={t('conversion select', { ns: 'common' })}
      value={value.name}
      onChange={(event) => {
        const conversion = ConversionTypes.find(conversion => conversion.name === event.target.value)
        if (conversion) {
          const preferences = getConversionPreferences(conversion)
          if (preferences) {
            const { unitFrom, unitTo } = preferences
            onChange(conversion, unitFrom, unitTo)
          }
        }
      }}
    >
      {optionNodes}
    </Select>
  )
})
