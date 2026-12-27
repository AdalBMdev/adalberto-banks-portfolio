import { useEffect, useState } from 'react'
import { portfolioCopy, type Locale } from './data/content'
import { SwarmPortfolioApp } from './templates/swarm/SwarmPortfolioApp'

export const LOCALE_STORAGE_KEY = 'adalberto-portfolio:locale:v1'

const getInitialLocale = (): Locale => {
  try {
    const storedLocale = window.localStorage.getItem(LOCALE_STORAGE_KEY)
    return storedLocale === 'en' ? 'en' : 'es'
  } catch {
    return 'es'
  }
}

function App() {
  const [locale, setLocale] = useState<Locale>(getInitialLocale)
  const copy = portfolioCopy[locale]

  useEffect(() => {
    document.documentElement.lang = locale
    document.title = copy.meta.title
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', copy.meta.description)

    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, locale)
    } catch {
      // locale setting falls back gracefully if storage is blocked
    }
  }, [copy.meta.description, copy.meta.title, locale])

  return <SwarmPortfolioApp locale={locale} onLocaleChange={setLocale} />
}

export default App
