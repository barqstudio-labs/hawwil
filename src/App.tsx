import { useCallback, useEffect, useMemo, useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import BigNumber from 'bignumber.js'
import { useCurrencyRatesContext } from './contexts'
import ConversionSelector from './components/ConversionSelector'
import Field from './components/Field'
import Keyboard from './components/Keyboard'
import About from './components/About'
import { getLastConversion, saveConversionPreferences, getConversionPreferences, saveLastConversion, updateUrl } from './utils/preferences'
import { convert, DecimalSeparator, formatNumber } from './utils/conversion'
import type { ConversionType, CurrencyType, KeyInfo, RichOption } from './types'
import currencies from './assets/currencies.json'
import styles from './App.module.css'

function App() {

  const { t, i18n } = useTranslation(['common', 'units'])

  const { rates } = useCurrencyRatesContext()

  const [currentConversion, setCurrentConversion] = useState<ConversionType>(getLastConversion()!)
  const [unitFrom, setUnitFrom] = useState(currentConversion.options[0])
  const [unitTo, setUnitTo] = useState(currentConversion.options[1])

  const [valueFrom, setValueFrom] = useState<string>('0')
  const [valueTo, setValueTo] = useState<string>('0')
  const [activeField, setActiveField] = useState<'from' | 'to'>('from')

  const [isAboutOpen, setIsAboutOpen] = useState(false)

  const { name: currentConversionName, options: currentConversionOptions } = currentConversion

  //#region Effects
  useEffect(() => {
    const preferences = getConversionPreferences(currentConversion)
    if (preferences) {
      const { unitFrom, unitTo } = preferences
      setCurrentConversion(currentConversion)
      setUnitFrom(unitFrom)
      setUnitTo(unitTo)
      setValueFrom('0')
      setValueTo('0')
      saveLastConversion(currentConversion)
      saveConversionPreferences(currentConversion, unitFrom, unitTo)
      updateUrl(currentConversion.name, unitFrom, unitTo)
      console.log('Loaded conversion preferences:', { conversion: currentConversion.name, unitFrom, unitTo })
    }
  }, [currentConversion])

  useEffect(() => {
    if (activeField === 'from') {
      setValueTo(convert(valueFrom, unitFrom, unitTo, currentConversionName, currencies, currentConversion.keyboardConfiguration?.showChangeSign))
    } else {
      setValueFrom(convert(valueTo, unitTo, unitFrom, currentConversionName, currencies, currentConversion.keyboardConfiguration?.showChangeSign))
    }
  }, [activeField, currentConversion.keyboardConfiguration?.showChangeSign, currentConversionName, unitFrom, unitTo, valueFrom, valueTo])

  useEffect(() => {
    if (activeField === 'from') {
      setValueFrom(prevValueTo => formatNumber(prevValueTo, undefined, false))
    } else {
      setValueTo(prevValueFrom => formatNumber(prevValueFrom, undefined, false))
    }
  }, [activeField])
  //#endregion

  //#region Handlers
  const handleKeyPress = useCallback((key: KeyInfo) => {
    if (key.type === 'numerical') {
      if (activeField === 'from') {
        setValueFrom(prevValueFrom => formatNumber(prevValueFrom === '0' ? key.value : prevValueFrom + key.value, undefined, false))
      } else {
        setValueTo(prevValueTo => formatNumber(prevValueTo === '0' ? key.value : prevValueTo + key.value, undefined, false))
      }
    } else if (key.value === 'decimalSeparator') {
      const ds = DecimalSeparator
      if (activeField === 'from') {
        setValueFrom(prevValueFrom => {
          return prevValueFrom.includes(ds) ? prevValueFrom : prevValueFrom + ds
        })
      } else {
        setValueTo(prevValueTo => {
          return prevValueTo.includes(ds) ? prevValueTo : prevValueTo + ds
        })
      }
    } else if (key.value === 'changeSign') {
      if (activeField === 'from') {
        setValueFrom(prevValueFrom => {
          if (prevValueFrom.startsWith('-')) return prevValueFrom.slice(1)
          return `-${prevValueFrom}`
        })
      } else {
        setValueTo(prevValueTo => {
          if (prevValueTo.startsWith('-')) return prevValueTo.slice(1)
          return `-${prevValueTo}`
        })
      }
    } else if (key.value === 'clear') {
      if (activeField === 'from') {
        setValueFrom('0')
      } else {
        setValueTo('0')
      }
    } else if (key.value === 'backspace') {
      if (activeField === 'from') {
        setValueFrom(prevValueFrom => {
          if (prevValueFrom.length === 1) return '0'
          return prevValueFrom.slice(0, -1)
        })
      } else {
        setValueTo(prevValueTo => {
          if (prevValueTo.length === 1) return '0'
          return prevValueTo.slice(0, -1)
        })
      }
    }
  }, [activeField])

  const handleFromFieldChange = useCallback((value: string) => {
    setValueFrom(formatNumber(value, undefined, false))
  }, [])

  const handleToFieldChange = useCallback((value: string) => {
    setValueTo(formatNumber(value, undefined, false))
  }, [])

  const handleFromFieldFocus = useCallback(() => {
    setActiveField('from')
  }, [])

  const handleToFieldFocus = useCallback(() => {
    setActiveField('to')
  }, [])

  const handleConversionChange = useCallback((conversion: ConversionType, unitFrom: string, unitTo: string) => {
    setCurrentConversion(conversion)
    setUnitFrom(unitFrom)
    setUnitTo(unitTo)
  }, [])

  const handleUnitFromChange = useCallback((unit: string) => {
    setUnitFrom(unit)
  }, [currentConversion, unitFrom, unitTo])

  const handleUnitToChange = useCallback((unit: string) => {
    setUnitTo(unit)
  }, [currentConversion, unitFrom, unitTo])

  useEffect(() => {
    saveLastConversion(currentConversion)
    saveConversionPreferences(currentConversion, unitFrom, unitTo)
    updateUrl(currentConversion.name, unitFrom, unitTo)
    console.log('Preferences updated:', { conversion: currentConversion.name, unitFrom, unitTo })
  }, [currentConversion, unitFrom, unitTo])

  const handleAboutClose = useCallback(() => {
    setIsAboutOpen(false)
  }, [])
  //#endregion

  //#region Memoized values
  const currencyConversionInfo = useMemo(() => {

    if (currentConversionName !== 'currency') return <span />
    if (!rates) return <span />
    
    return <div className={styles['currency-conversion-info']}>
      <span>
        {t('base rate', {
          unitFrom,
          rate: convert(new BigNumber(1), unitFrom, unitTo, currentConversionName, currencies),
          unitTo
        })}
      </span>
      <span>
        <Trans t={t} i18nKey="provider" values={{ provider: rates.provider }}>Provided by <a href={rates.provider}>{rates.provider}</a></Trans>
      </span>
      <span>
        {t('updated', { date: new Date(rates.time_last_update_unix * 1000).toLocaleString() })}
      </span>
    </div>
  }, [currentConversionName, rates, t, unitFrom, unitTo])

  const unitOptions = useMemo<RichOption[]>(() => {
    if (currentConversionName === 'currency') {
      return Object.entries(currencies).map(([code, data]) => ({ value: code, label: `${data.name}`, symbol: data.symbol }))
    }
    return currentConversionOptions.map(option => ({ value: option, label: t(option, { ns: 'units' }) }))
  }, [currentConversionName, currentConversionOptions, t])

  const unitFromSymbol = useMemo(() => {
    if (currentConversionName === 'currency' && unitFrom in currencies) {
      return (currencies as Record<string, CurrencyType>)[unitFrom].symbol
    }
    return ''
  }, [currentConversionName, unitFrom])

  const unitToSymbol = useMemo(() => {
    if (currentConversionName === 'currency' && unitTo in currencies) {
      return (currencies as Record<string, CurrencyType>)[unitTo].symbol_native
    }
    return ''
  }, [currentConversionName, unitTo])
  //#endregion

  return (
    <>
      <div
        className={styles.container}
      >
        <div className={styles['top-bar']}>
          <ConversionSelector
            className={styles['conversion-selector']}
            value={currentConversion}
            onChange={handleConversionChange}
          />
          <button className={styles['info-button']} onClick={() => i18n.changeLanguage(i18n.language.startsWith('ar') ? 'en' : 'ar')} aria-label="Language">{t('language', { ns: 'common' })}</button>
          <button className={styles['info-button']} onClick={() => setIsAboutOpen(true)} aria-label={t('about', { ns: 'common' })}>ℹ️</button>
        </div>
        <Field
          className={styles['field-from']}
          ariaLabel={t('from field', { ns: 'common' })}
          unitAriaLabel={t('from unit', { ns: 'common' })}
          active={activeField === 'from'}
          onFocus={handleFromFieldFocus}
          value={valueFrom}
          onChange={handleFromFieldChange}
          options={unitOptions}
          currentOption={unitFrom}
          onUnitChange={handleUnitFromChange}
          unit={unitFromSymbol}
        />
        <Field
          className={styles['field-to']}
          ariaLabel={t('to field', { ns: 'common' })}
          unitAriaLabel={t('to unit', { ns: 'common' })}
          active={activeField === 'to'}
          onFocus={handleToFieldFocus}
          value={valueTo}
          onChange={handleToFieldChange}
          options={unitOptions}
          currentOption={unitTo}
          onUnitChange={handleUnitToChange}
          unit={unitToSymbol}
        />
        {currencyConversionInfo}
        <Keyboard
          className={styles.keyboard}
          onKeyPress={handleKeyPress}
          configuration={currentConversion.keyboardConfiguration}
        />
      </div>
      <About
        isOpen={isAboutOpen}
        onClose={handleAboutClose}
      />
    </>
  )
}

export default App
