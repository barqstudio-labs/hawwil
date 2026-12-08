import { createContext, useState, useEffect } from 'react'
import { fetchRates, readCachedRates, type RateData } from '../utils/currency-api'

interface CurrencyRatesContextType {
  rates?: RateData
  offline: boolean
}

export const CurrencyRatesContext = createContext<CurrencyRatesContextType | undefined>(undefined)


interface CurrencyRatesProviderProps {
  children: React.ReactNode
}

export function CurrencyRatesProvider({ children }: CurrencyRatesProviderProps) {

  const [rates, setRates] = useState<RateData | undefined>(() => readCachedRates())
  const [offline, setOffline] = useState(false)

  useEffect(() => {
    let cancelled = false
    fetchRates()
      .then(data => {
        if (cancelled) return
        setRates(data)
        setOffline(false)
      })
      .catch(() => {
        if (cancelled) return
        setOffline(true)
      })
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <CurrencyRatesContext.Provider value={{ rates, offline }}>
      {children}
    </CurrencyRatesContext.Provider>
  )
}
