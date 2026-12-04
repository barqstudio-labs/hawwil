import { createContext, useState, useEffect } from 'react'
import { fetchRates, type RateData } from '../utils/currency-api'

interface CurrencyRatesContextType {
  rates?: RateData
}

export const CurrencyRatesContext = createContext<CurrencyRatesContextType | undefined>(undefined)


interface CurrencyRatesProviderProps {
  children: React.ReactNode
}

export function CurrencyRatesProvider({ children }: CurrencyRatesProviderProps) {

  const [rates, setRates] = useState<RateData>()

  useEffect(() => {
    fetchRates().then(setRates)
  }, [])
  
  return (
    <CurrencyRatesContext.Provider value={{ rates }}>
      {children}
    </CurrencyRatesContext.Provider>
  )
}
