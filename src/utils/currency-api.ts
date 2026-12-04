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

// Remove the rate data from the local storage when the app is loaded so that the rates can be fetched if a previous fetch was halted
localStorage.removeItem('rateData-loading')

/**
 * Fetch the exchange rates from the API
 * @param base The base currency to convert from
 * @returns The exchange rates
 */
export async function fetchRates(base: string = 'USD'): Promise<RateData> {
  if (localStorage.getItem(`rateData-loading`)) {
    return new Promise<RateData>((resolve) => {
      const interval = setInterval(() => {
        const rawRateData = localStorage.getItem(`rateData-${base}`)
        if (rawRateData) {
          const rateData = JSON.parse(rawRateData) as RateData
          clearInterval(interval)
          resolve(rateData)
        }
      }, 1000)
    })
  }
  
  localStorage.setItem(`rateData-loading`, 'true')

  const response = await fetch(`https://open.er-api.com/v6/latest/${base}`)
  const data = await response.json() as RateData

  localStorage.setItem(`rateData-${base}`, JSON.stringify(data))
  localStorage.removeItem(`rateData-loading`)

  return data
}

/**
 * Get the exchange rates from the local storage. If the rates are not available or are outdated, fetch them from the API.
 * This function will return undefined if the rates are not available or are outdated.
 * @param base The base currency to convert from
 * @returns The exchange rates
 */
export function getRates(base: string = 'USD'): RateData | undefined {
  const rawRateData = localStorage.getItem(`rateData-${base}`)
  if (rawRateData) {
    const rateData = JSON.parse(rawRateData) as RateData
    const currentTime = Date.now() / 1000
    if (currentTime < rateData.time_next_update_unix) {
      return rateData
    } else {
      fetchRates(base)
    }
  } else {
    fetchRates(base)
  }
}
