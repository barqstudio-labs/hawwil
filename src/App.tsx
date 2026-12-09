import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import BigNumber from 'bignumber.js'
import { useCurrencyRatesContext } from './contexts'
import ConversionSelector from './components/ConversionSelector'
import Field from './components/Field'
import Keyboard from './components/Keyboard'
import { getLastConversion, saveConversionPreferences, getConversionPreferences, saveLastConversion, updateUrl } from './utils/preferences'
import { convert, DecimalSeparator, formatNumber, arNum, setArabicDigits } from './utils/conversion'
import type { ConversionType, CurrencyType, KeyInfo, RichOption } from './types'
import currencies from './assets/currencies.json'
import styles from './App.module.css'

function App() {

  const { t, i18n } = useTranslation(['common', 'units'])

  const { rates, offline } = useCurrencyRatesContext()

  const [currentConversion, setCurrentConversion] = useState<ConversionType>(getLastConversion()!)
  // Resolve the saved units before the first paint. Currency has no static options, so waiting for the
  // effect below painted "USD" in the second field until the rate list settled.
  const initialPreferences = useMemo(() => getConversionPreferences(currentConversion), [currentConversion])
  const [unitFrom, setUnitFrom] = useState<string>(() => initialPreferences?.unitFrom ?? currentConversion.options[0])
  const [unitTo, setUnitTo] = useState<string>(() => initialPreferences?.unitTo ?? currentConversion.options[1])

  const [valueFrom, setValueFrom] = useState<string>('0')
  const [valueTo, setValueTo] = useState<string>('0')
  const [activeField, setActiveField] = useState<'from' | 'to'>('from')


  const { name: currentConversionName, options: currentConversionOptions } = currentConversion

  //#region Effects
  useEffect(() => {
    setArabicDigits((i18n.language || '').startsWith('ar'))
  }, [i18n.language])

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
  }, [activeField, currentConversion.keyboardConfiguration?.showChangeSign, currentConversionName, rates, unitFrom, unitTo, valueFrom, valueTo])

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

  //#endregion

  //#region Memoized values
  const language = i18n.language?.startsWith('ar') ? 'ar-EG' : 'en-GB'

  const currencyNames = useMemo(() => {
    try {
      return new Intl.DisplayNames([language], { type: 'currency' })
    } catch {
      return undefined
    }
  }, [language])

  const currencyName = useCallback((code: string) => {
    let name = code
    try {
      const localized = currencyNames?.of(code)
      if (localized) name = localized
      else name = (currencies as Record<string, CurrencyType>)[code]?.name ?? code
    } catch {
      // Intl rejects a few legacy codes; fall back to the bundled name.
      name = (currencies as Record<string, CurrencyType>)[code]?.name ?? code
    }
    return language.startsWith('ar') ? arNum(name) : name
  }, [currencyNames, language])

  const currencyConversionInfo = useMemo(() => {

    if (currentConversionName !== 'currency') return <span />

    if (!rates) {
      return <div className={styles['currency-conversion-info']}>
        <span>{t('rates unavailable')}</span>
      </div>
    }

    const rawRate = convert(new BigNumber(1), unitFrom, unitTo, currentConversionName, currencies)
    const numericRate = Number(String(rawRate).replace(/,/g, ''))
    const rateText = Number.isFinite(numericRate)
      ? new Intl.NumberFormat(language, { maximumFractionDigits: 4 }).format(numericRate)
      : (language.startsWith('ar') ? arNum(String(rawRate)) : String(rawRate))
    const stamp = Number(rates.time_last_update_unix) * 1000
    const dateText = Number.isFinite(stamp) && stamp > 0
      ? new Date(stamp).toLocaleString(language, { dateStyle: 'medium', timeStyle: 'short' })
      : ''
    const providerUrl = /^https?:\/\//.test(rates.provider ?? '') ? rates.provider : `https://${rates.provider}`

    return <div className={styles['currency-conversion-info']}>
      <span className={styles['rate-line']}>{`${language.startsWith('ar') ? arNum(1) : '1'} ${currencyName(unitFrom)} = ${rateText} ${currencyName(unitTo)}`}</span>
      {offline && <span className={styles['rates-note']}>{t('rates cached')}</span>}
      <span>
        {t('provider label')}{' '}
        <a href={providerUrl} target="_blank" rel="noreferrer">{rates.provider}</a>
      </span>
      {dateText && <span>{t('updated', { date: dateText })}</span>}
    </div>
  }, [currencyName, currentConversionName, language, offline, rates, t, unitFrom, unitTo])

  const unitOptions = useMemo<RichOption[]>(() => {
    if (currentConversionName === 'currency') {
      return Object.entries(currencies).map(([code, data]) => ({ value: code, label: currencyName(code), symbol: data.symbol }))
    }
    return currentConversionOptions.map(option => ({ value: option, label: t(option, { ns: 'units' }) }))
  }, [currencyName, currentConversionName, currentConversionOptions, t])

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
        <header className={styles.header}>
          <span className={styles.brand}>
            <svg className={styles.logo} viewBox="0 0 32 32" width="34" height="34" role="img" aria-label={t('title')}>
              <defs>
                <linearGradient id="hawwil-tile" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#b07a20" />
                  <stop offset="1" stopColor="#7c5301" />
                </linearGradient>
              </defs>
              <rect width="32" height="32" rx="9" fill="url(#hawwil-tile)" />
              <g fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9.6 12.4h10.4m0 0-2.9-2.9m2.9 2.9-2.9 2.9" />
                <path d="M22.4 19.6H12m0 0 2.9-2.9M12 19.6l2.9 2.9" />
              </g>
            </svg>
            <h1 className={styles.title}>{t('title')}</h1>
          </span>
          <span className={styles.tagline}>{t('description')}</span>
          <button className={styles['info-button']} onClick={() => i18n.changeLanguage(i18n.language.startsWith('ar') ? 'en' : 'ar')} aria-label="Language">{t('language', { ns: 'common' })}</button>
        </header>
        <div className={styles['top-bar']}>
          <ConversionSelector
            className={styles['conversion-selector']}
            value={currentConversion}
            onChange={handleConversionChange}
          />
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
    </>
  )
}

export default App
