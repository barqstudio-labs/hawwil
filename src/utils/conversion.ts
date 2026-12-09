import BigNumber from "bignumber.js"
import { getRates } from "./currency-api"
import type { ConversionType, CurrencyType } from "../types"

const locale = navigator.language

let arabicDigits = (navigator.language || '').toLowerCase().startsWith('ar')

/** تحويل أرقام الناتج لأرقام عربية لما الواجهة عربية. */
export const arNum = (v: string | number): string =>
  String(v).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)])

/** عرض الأرقام العربية كاملة: أرقام + فاصل عشري + فاصل آلاف. */
export const arNumFull = (v: string | number): string =>
  arNum(v).replace(/,/g, '٬').replace(/\./g, '٫')

/** إرجاع إدخال المستخدم العربي لأرقام لاتينية عشان الحساب. */
export const toLatinDigits = (v: string): string =>
  v.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/٬/g, ',')
    .replace(/٫/g, '.')

/** الواجهة تناديها لما تتغير اللغة. */
export function setArabicDigits(on: boolean): void {
  arabicDigits = on
}

/** هل الواجهة بتعرض أرقامًا عربية؟ (للعرض بس، مش للحساب) */
export const isArabicDigits = (): boolean => arabicDigits
export const DecimalSeparator = (0.1).toLocaleString(locale).replace(/\d/g, '')

BigNumber.config({
  DECIMAL_PLACES: 50,
  FORMAT: {
    decimalSeparator: DecimalSeparator,
    groupSeparator: DecimalSeparator === '.' ? ',' : '.',
    groupSize: 3,
  }
})

export const ConversionTypes: Array<ConversionType> = [{
  name: 'currency',
  options: [],
  keyboardConfiguration: {
    showChangeSign: false,
  },
}, {
  name: 'volume',
  options: ['milliliters', 'cubic centimeters', 'liters', 'cubic meters', 'teaspoons us', 'tablespoons us', 'fluid ounces us', 'cups us', 'pints us', 'quarts us', 'gallons us', 'cubic inches', 'cubic feet', 'cubic yards', 'teaspoons uk', 'tablespoons uk', 'fluid ounces uk', 'pints uk', 'quarts uk', 'gallons uk'],
  keyboardConfiguration: {
    showChangeSign: false,
  },
}, {
  name: 'length',
  options: ['nanometers', 'microns', 'millimeters', 'centimeters', 'meters', 'kilometers', 'inches', 'feet', 'yards', 'miles', 'nautical miles', 'light years', 'parsecs'],
  keyboardConfiguration: {
    showChangeSign: false,
  },
}, {
  name: 'weight and mass',
  options: ['carats', 'milligrams', 'centigrams', 'decigrams', 'grams', 'dekagrams', 'hectograms', 'kilograms', 'metric tonnes', 'ounces', 'pounds', 'stones', 'short tons us', 'long tons uk'],
  keyboardConfiguration: {
    showChangeSign: false,
  },
}, {
  name: 'temperature',
  options: ['celsius', 'fahrenheit', 'kelvin'],
}, {
  name: 'energy',
  options: ['electron volts', 'joules', 'kilojoules', 'thermal calories', 'food calories', 'foot pounds', 'british thermal units', 'kilowatt hours'],
  keyboardConfiguration: {
    showChangeSign: false,
  },
}, {
  name: 'area',
  options: ['square millimeters', 'square centimeters', 'square meters', 'hectares', 'square kilometers', 'square inches', 'square feet', 'square yards', 'acres', 'square miles', 'feddans', 'qirats', 'sahms'],
}, {
  name: 'speed',
  options: ['centimeters per second', 'meters per second', 'kilometers per hour', 'feed per second', 'miles per hour', 'knots', 'mach'],
  keyboardConfiguration: {
    showChangeSign: false,
  },
}, {
  name: 'time',
  options: ['microseconds', 'milliseconds', 'seconds', 'minutes', 'hours', 'days', 'weeks', 'months', 'years', 'decades', 'centuries', 'millennia'],
  keyboardConfiguration: {
    showChangeSign: false,
  },
}, {
  name: 'power',
  options: ['watts', 'kilowatts', 'megawatts', 'gigawatts', 'horsepower us', 'foot pounds per minute', 'btu per minute', 'btu per hour'],
}, {
  name: 'data',
  options: ['bits', 'nibble', 'bytes', 'kilobits', 'kibibits', 'kilobytes', 'kibibytes', 'megabits', 'mebibits', 'megabytes', 'mebibytes', 'gigabits', 'gibibits', 'gigabytes', 'gibibytes', 'terabits', 'tebibits', 'terabytes', 'tebibytes', 'petabits', 'pebibits', 'petabytes', 'pebibytes', 'exabits', 'exbibits', 'exabytes', 'exbibytes', 'zettabits', 'zebibits', 'zettabytes', 'zebibytes', 'yottabits', 'yobibits', 'yottabytes', 'yobibytes'],
  keyboardConfiguration: {
    showChangeSign: false,
  },
}, {
  name: 'pressure',
  options: ['atmospheres', 'bars', 'kilopascals', 'millimeters of mercury', 'pascals', 'pounds per square inch'],
  keyboardConfiguration: {
    showChangeSign: false,
  },
}, {
  name: 'angle',
  options: ['degrees', 'gradians', 'radians'],
}] as const


interface ConversionsType {
  volume: Record<string, BigNumber>
  length: Record<string, BigNumber>
  'weight and mass': Record<string, BigNumber>
  temperature: Record<string, Record<string, (value: BigNumber) => BigNumber>>
  energy: Record<string, BigNumber>
  area: Record<string, BigNumber>
  speed: Record<string, BigNumber>
  time: Record<string, BigNumber>
  power: Record<string, BigNumber>
  data: Record<string, BigNumber>
  pressure: Record<string, BigNumber>
  angle: Record<string, BigNumber>
}

export const Conversions: ConversionsType = {
  'volume': {
    'milliliters': new BigNumber(1000),
    'cubic centimeters': new BigNumber(1000),
    'liters': new BigNumber(1),
    'cubic meters': new BigNumber(0.001),
    'teaspoons us': new BigNumber(202.8841),
    'tablespoons us': new BigNumber(67.62805),
    'fluid ounces us': new BigNumber(33.81402),
    'cups us': new BigNumber(4.226753),
    'pints us': new BigNumber(2.113376),
    'quarts us': new BigNumber(1.056688),
    'gallons us': new BigNumber(0.2641721),
    'cubic inches': new BigNumber(61.02374),
    'cubic feet': new BigNumber(0.03531467),
    'cubic yards': new BigNumber(0.001307951),
    'teaspoons uk': new BigNumber(168.9364),
    'tablespoons uk': new BigNumber(56.31213),
    'fluid ounces uk': new BigNumber(35.19508),
    'pints uk': new BigNumber(1.759754),
    'quarts uk': new BigNumber(0.879877),
    'gallons uk': new BigNumber(0.2199692)
  },
  'length': {
    'nanometers': new BigNumber(1e+9),
    'microns': new BigNumber(1e+6),
    'millimeters': new BigNumber(1000),
    'centimeters': new BigNumber(100),
    'meters': new BigNumber(1),
    'kilometers': new BigNumber(0.001),
    'inches': new BigNumber('39.37007874015748'),
    'feet': new BigNumber('3.280839895013123'),
    'yards': new BigNumber('1.0936132983377078'),
    'miles': new BigNumber('0.0006213711922373339'),
    'nautical miles': new BigNumber('0.0005399568034557236'),
    'light years': new BigNumber(1.057e-16),
    'parsecs': new BigNumber(3.24e-17)
  },
  'weight and mass': {
    'carats': new BigNumber(5000),
    'milligrams': new BigNumber(1e+6),
    'centigrams': new BigNumber(1e+5),
    'decigrams': new BigNumber(1e+4),
    'grams': new BigNumber(1000),
    'dekagrams': new BigNumber(100),
    'hectograms': new BigNumber(10),
    'kilograms': new BigNumber(1),
    'metric tonnes': new BigNumber(0.001),
    'ounces': new BigNumber(35.27396),
    'pounds': new BigNumber(2.204623),
    'stones': new BigNumber(0.157473),
    'short tons us': new BigNumber(0.001102311),
    'long tons uk': new BigNumber(0.0009842073)
  },
  'temperature': {
    'celsius': {
      'fahrenheit': (c: BigNumber) => c.times(9).div(5).plus(32),
      'kelvin': (c: BigNumber) => c.plus(273.15)
    },
    'fahrenheit': {
      'celsius': (f: BigNumber) => (f.minus(32)).times(5).div(9),
      'kelvin': (f: BigNumber) => (f.plus(459.67)).times(5).div(9)
    },
    'kelvin': {
      'celsius': (k: BigNumber) => k.minus(273.15),
      'fahrenheit': (k: BigNumber) => k.times(9).div(5).minus(459.67)
    }
  },
  'energy': {
    'electron volts': new BigNumber(6.241509e+18),
    'joules': new BigNumber(1),
    'kilojoules': new BigNumber(0.001),
    'thermal calories': new BigNumber(0.2390057),
    'food calories': new BigNumber(0.0002390057),
    'foot pounds': new BigNumber(0.7375621),
    'british thermal units': new BigNumber(0.0009478171),
    'kilowatt hours': new BigNumber(2.77777778e-7)
  },
  'area': {
    'square millimeters': new BigNumber(1e+6),
    'square centimeters': new BigNumber(1e+4),
    'square meters': new BigNumber(1),
    'hectares': new BigNumber(0.0001),
    'square kilometers': new BigNumber(1e-6),
    'square inches': new BigNumber(1550.003),
    'square feet': new BigNumber(10.76391),
    'square yards': new BigNumber(1.19599),
    'acres': new BigNumber(0.0002471054),
    'square miles': new BigNumber(3.86102159e-7),
    'feddans': new BigNumber(1).dividedBy(4200.833),
    'qirats': new BigNumber(24).dividedBy(4200.833),
    'sahms': new BigNumber(576).dividedBy(4200.833)
  },
  'speed': {
    'centimeters per second': new BigNumber(100),
    'meters per second': new BigNumber(1),
    'kilometers per hour': new BigNumber(3.6),
    'feed per second': new BigNumber(3.28084),
    'miles per hour': new BigNumber(2.237136),
    'knots': new BigNumber(1.944012),
    'mach': new BigNumber(0.002938583)
  },
  'time': {
    'microseconds': new BigNumber(1e+6),
    'milliseconds': new BigNumber(1000),
    'seconds': new BigNumber(1),
    'minutes': new BigNumber(0.01666667),
    'hours': new BigNumber(0.0002777778),
    'days': new BigNumber(1.157407e-5),
    'weeks': new BigNumber(1.653439e-6),
    'months': new BigNumber(3.802648e-7),
    'years': new BigNumber(3.168808e-8),
    'decades': new BigNumber(3.168808e-9),
    'centuries': new BigNumber(3.168808e-10),
    'millennia': new BigNumber(3.168808e-11)
  },
  'power': {
    'watts': new BigNumber(1),
    'kilowatts': new BigNumber(0.001),
    'megawatts': new BigNumber(1e-6),
    'gigawatts': new BigNumber(1e-9),
    'horsepower us': new BigNumber(0.001341022),
    'foot pounds per minute': new BigNumber(44.25373),
    'btu per minute': new BigNumber(0.05686902),
    'btu per hour': new BigNumber(0.0009478171)
  },
  'data': {
    'bits': new BigNumber(8),
    'nibble': new BigNumber(2),
    'bytes': new BigNumber(1),
    'kilobits': new BigNumber(0.008),
    'kibibits': new BigNumber(0.0078125),
    'kilobytes': new BigNumber(0.001),
    'kibibytes': new BigNumber(0.0009765625),
    'megabits': new BigNumber(8e-6),
    'mebibits': new BigNumber(7.62939453125e-6),
    'megabytes': new BigNumber(1e-6),
    'mebibytes': new BigNumber(9.5367431640625e-7),
    'gigabits': new BigNumber(8e-9),
    'gibibits': new BigNumber(7.450580596923828e-9),
    'gigabytes': new BigNumber(1e-9),
    'gibibytes': new BigNumber(9.313225746154785e-10),
    'terabits': new BigNumber(8e-12),
    'tebibits': new BigNumber(8.17124146179199e-12),
    'terabytes': new BigNumber(1e-12),
    'tebibytes': new BigNumber(1.024e-12),
    'petabits': new BigNumber(8e-15),
    'pebibits': new BigNumber(8.388608e-15),
    'petabytes': new BigNumber(1e-15),
    'pebibytes': new BigNumber(1.073741824e-15),
    'exabits': new BigNumber(8e-18),
    'exbibits': new BigNumber(8.589934592e-18),
    'exabytes': new BigNumber(1e-18),
    'exbibytes': new BigNumber(1.152921505e-18),
    'zettabits': new BigNumber(8e-21),
    'zebibits': new BigNumber(8.796093022e-21),
    'zettabytes': new BigNumber(1e-21),
    'zebibytes': new BigNumber(1.18059162e-21),
    'yottabits': new BigNumber(8e-24),
    'yobibits': new BigNumber(9.0949470177e-24),
    'yottabytes': new BigNumber(1e-24),
    'yobibytes': new BigNumber(1.208925819e-24)
  },
  'pressure': {
    'atmospheres': new BigNumber(1),
    'bars': new BigNumber(1.01325),
    'kilopascals': new BigNumber(101.325),
    'millimeters of mercury': new BigNumber(760.1275),
    'pascals': new BigNumber(101325),
    'pounds per square inch': new BigNumber(14.69595)
  },
  'angle': {
    'degrees': new BigNumber(1),
    'gradians': new BigNumber(1.111111),
    'radians': new BigNumber(0.01745329)
  }
} as const


export function convert(value: BigNumber | string, from: string, to: string, type: string, currencies?: Record<string, CurrencyType>, allowNegatives: boolean = true): string {

  const rates = getRates()

  if (type === 'currency' && !rates) {
    console.warn('Currency conversion requested without rates')
    return '...'
  }

  if (typeof value === 'string') {
    value = parseNumber(value)
  }

  if (value.isNaN()) {
    return formatNumber(value)
  }

  if (!allowNegatives) {
    if (value.isNegative()) {
      value = value.abs()
    }
  }

  if (!from || !to) {
    return formatNumber(value)
  }

  try {
    if (type === 'temperature') {
      return formatNumber(Conversions[type][from][to](value))
    } else if (type === 'currency') {
      if (!rates || !currencies) {
        throw new Error('Rates are required for currency conversion')
      }
      const decimalDigits = currencies[to].decimal_digits
      return formatNumber(value.times(rates.rates[to]).div(rates.rates[from]), decimalDigits, false)
    }
    const conversion = Conversions[type as keyof ConversionsType] as Record<string, BigNumber>
    return formatNumber(value.times(conversion[to]).div(conversion[from]))
  } catch (error) {
    console.warn(error)
    return formatNumber(value)
  }
}


const parseNumberRegex = new RegExp(`[^-${DecimalSeparator}0-9]`, 'g')

export function parseNumber(value: string): BigNumber {
  if (value.includes('e')) {
    return new BigNumber(value.replace(DecimalSeparator, '.'))
  }
  const cleanedValue = value.replace(parseNumberRegex, '').replace(DecimalSeparator, '.')
  try {
    const parsed = new BigNumber(cleanedValue)
    return parsed.isNaN() ? new BigNumber(0) : parsed
  } catch (error) {
    console.warn(error)
    return new BigNumber(0)
  }
}


const escapedDecimalSeparator = DecimalSeparator.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')
const emptyDecimalsRegex = new RegExp(`${escapedDecimalSeparator}0*$`)

const MAX_PRECISION = 6

export function formatNumber(value: BigNumber | string, decimalPlaces?: number, allowExpontential: boolean = true): string {
  let append = ''
  if (typeof value === 'string') {

    const match = value.match(emptyDecimalsRegex)
    if (match && match[0]) {
      append = match[0]
    }

    value = parseNumber(value)
  }

  if (allowExpontential && !value.isZero()) {
    const absValue = value.abs()
    if (absValue.isGreaterThan(1e+9)) {
      return value.toExponential(7).replace('.', DecimalSeparator)
    }
  }

  if (value.isEqualTo(0)) {
    return '0' + append
  }

  if (decimalPlaces) {
    if (decimalPlaces > MAX_PRECISION) {
      return value.toFixed(MAX_PRECISION) + append
    }
    return value.toFixed(decimalPlaces) + append
  }
  if ((value.precision() ?? 0) > MAX_PRECISION) {
    const precise = value.toPrecision(MAX_PRECISION)
    // toPrecision pads with zeros ("100819.992000000"); trim them, keep exponent forms intact.
    const trimmed = precise.includes('e') || !precise.includes('.') ? precise : precise.replace(/0+$/, '').replace(/\.$/, '')
    return trimmed.replace('.', DecimalSeparator) + append
  }
  return value.toFormat() + append
}
