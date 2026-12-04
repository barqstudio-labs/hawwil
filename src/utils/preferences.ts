import type { ConversionType } from "../types"
import { ConversionTypes } from "./conversion"

// URL parameters are read once at startup, before the app rewrites the URL, and win over saved preferences.
let initialUrl: { conversion: ConversionType, from: string, to: string } | undefined = getConversionFromUrl()
let initialUrlUsed = false

export function saveLastConversion(conversion: ConversionType) {
  if (!conversion?.name) return
  localStorage.setItem('lastConversion', conversion.name)
}

export function getLastConversion(): ConversionType {
  if (initialUrl) return initialUrl.conversion
  const lastConversion = localStorage.getItem('lastConversion')
  if (lastConversion)
    return ConversionTypes.find(conversion => conversion.name === lastConversion)!
  return ConversionTypes[0]
}

export function saveConversionPreferences(conversion: ConversionType, unitFrom: string, unitTo: string) {
  if (!conversion?.name) return
  const preferences = localStorage.getItem('conversion') ?? '{}'
  const parsedPreferences = JSON.parse(preferences)
  if (!(conversion.name in parsedPreferences)) {
    parsedPreferences[conversion.name] = { unitFrom, unitTo }
  }
  if (unitFrom) parsedPreferences[conversion.name].unitFrom = unitFrom
  if (unitTo) parsedPreferences[conversion.name].unitTo = unitTo
  localStorage.setItem('conversion', JSON.stringify(parsedPreferences))
}

export function getConversionPreferences(conversion: ConversionType | null): { unitFrom: string, unitTo: string } | null {
  if (!conversion?.name) return null
  if (initialUrl && !initialUrlUsed && initialUrl.conversion.name === conversion.name) {
    initialUrlUsed = true
    const fromOk = (conversion.options as string[]).includes(initialUrl.from)
    const toOk = (conversion.options as string[]).includes(initialUrl.to)
    if (fromOk && toOk) return { unitFrom: initialUrl.from, unitTo: initialUrl.to }
  }
  const preferences = localStorage.getItem('conversion')
  if (preferences) {
    const parsedPreferences = JSON.parse(preferences)
    if (conversion.name in parsedPreferences) {
      return parsedPreferences[conversion.name]
    }
  }

  if (conversion.name === 'currency') {
    console.warn('No preferences found for currency conversion, defaulting to USD -> EGP')
    return {
      unitFrom: 'USD',
      unitTo: 'EGP'
    }
  }
  console.warn(`No preferences found for conversion ${conversion.name}, defaulting to first two options`)
  return {
    unitFrom: conversion.options[0],
    unitTo: conversion.options[1]
  }
}


export function updateUrl(conversionName: string, unitFrom?: string, unitTo?: string) {
  const url = new URL(window.location.href)
  conversionName = conversionName?.replace(/ /g, '-')
  unitFrom = unitFrom?.replace(/ /g, '-')
  unitTo = unitTo?.replace(/ /g, '-')
  
  url.searchParams.delete('conversion')
  url.searchParams.delete('from')
  url.searchParams.delete('to')

  if (conversionName) url.searchParams.set('conversion', conversionName)
  if (unitFrom) url.searchParams.set('from', unitFrom)
  if (unitTo) url.searchParams.set('to', unitTo)
  window.history.pushState({}, '', url.toString())
}

function getConversionFromUrl(): { conversion: ConversionType, from: string, to: string } | undefined {
  const url = new URL(window.location.href)
  const conversionName = url.searchParams.get('conversion')
  if (!conversionName) return
  const from = url.searchParams.get('from')?.replace(/-/g, ' ')
  if (!from) return
  const to = url.searchParams.get('to')?.replace(/-/g, ' ')
  if (!to) return
  const conversion = ConversionTypes.find(conversion => conversion.name === conversionName)
  if (!conversion) return
  return { conversion, from, to }
}
