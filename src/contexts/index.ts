import { useContext } from "react"
import { CurrencyRatesContext } from "./CurrencyRatesContext"

export function useCurrencyRatesContext() {
  const context = useContext(CurrencyRatesContext)
  if (!context) {
    throw new Error('useCurrencyRatesContext must be used within a CurrencyRatesProvider')
  }
  return context
}
