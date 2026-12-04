import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import Backend from 'i18next-http-backend'
import LanguageDetector from 'i18next-browser-languagedetector'

function applyDirection(lng: string) {
  const base = (lng || 'ar').split('-')[0]
  document.documentElement.lang = base
  document.documentElement.dir = base === 'ar' ? 'rtl' : 'ltr'
  document.title = base === 'ar' ? 'حوّل' : 'Hawwil'
}

i18n
  .use(Backend)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: 'ar',
    ns: ['common', 'units'],
    defaultNS: 'common',
    supportedLngs: ['ar', 'en'],
    nonExplicitSupportedLngs: true,
    load: 'languageOnly',
    detection: { order: ['querystring', 'localStorage'], lookupQuerystring: 'lng', caches: ['localStorage'] },
    interpolation: {
      escapeValue: false,
    },
    backend: {
      loadPath: `${import.meta.env.BASE_URL}locales/{{lng}}/{{ns}}.json`,
    },
  })

i18n.on('languageChanged', applyDirection)
applyDirection(i18n.language)

export default i18n
