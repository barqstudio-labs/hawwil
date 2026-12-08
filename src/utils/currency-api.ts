export interface Currency {
  code: string
  name: string
  symbol: string
  decimal_digits: number
  country?: string
}

export interface RateData {
  provider: string
  base_code: string
  time_last_update_unix: number
  time_next_update_unix: number
  rates: {
    [key: string]: number
  }
}

const LOADING_KEY = 'rateData-loading'

// Remove the loading flag on load so a halted fetch never blocks a fresh one.
localStorage.removeItem(LOADING_KEY)

/**
 * Read the last saved rates for a base currency, without touching the network.
 */
export function readCachedRates(base: string = 'USD'): RateData | undefined {
  const rawRateData = localStorage.getItem(`rateData-${base}`)
  if (!rawRateData) return undefined
  try {
    return JSON.parse(rawRateData) as RateData
  } catch {
    return undefined
  }
}

/**
 * Fetch the exchange rates from the API. Rejects when the network is unavailable
 * so callers can fall back to the last saved rates.
 */
export async function fetchRates(base: string = 'USD'): Promise<RateData> {
  if (localStorage.getItem(LOADING_KEY)) {
    return new Promise<RateData>((resolve, reject) => {
      const started = Date.now()
      const interval = setInterval(() => {
        const rateData = readCachedRates(base)
        if (rateData) {
          clearInterval(interval)
          resolve(rateData)
        } else if (Date.now() - started > 10000) {
          clearInterval(interval)
          reject(new Error('rates are not available'))
        }
      }, 500)
    })
  }

  localStorage.setItem(LOADING_KEY, 'true')
  try {
    const response = await fetch(`https://open.er-api.com/v6/latest/${base}`)
    if (!response.ok) throw new Error(`rates request failed: ${response.status}`)
    const data = await response.json() as RateData
    localStorage.setItem(`rateData-${base}`, JSON.stringify(data))
    return data
  } finally {
    localStorage.removeItem(LOADING_KEY)
  }
}

/**
 * Get the exchange rates from the local storage. Refreshes them in the background
 * when they are outdated, and returns undefined when nothing is saved yet.
 */
export function getRates(base: string = 'USD'): RateData | undefined {
  const rateData = readCachedRates(base)
  if (!rateData) {
    fetchRates(base).catch(() => undefined)
    return undefined
  }
  if (Date.now() / 1000 >= rateData.time_next_update_unix) {
    fetchRates(base).catch(() => undefined)
  }
  return rateData
}
