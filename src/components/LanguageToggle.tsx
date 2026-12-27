import type { Locale } from '../data/content'

type LanguageToggleProps = {
  locale: Locale
  onChange: (locale: Locale) => void
}

export function LanguageToggle({ locale, onChange }: LanguageToggleProps) {
  const nextLocale: Locale = locale === 'es' ? 'en' : 'es'
  const label = locale === 'es' ? 'Switch to English' : 'Cambiar a español'

  return (
    <button
      className="language-toggle"
      type="button"
      aria-label={label}
      onClick={() => onChange(nextLocale)}
    >
      <span className={locale === 'es' ? 'is-active' : ''}>ES</span>
      <span aria-hidden="true">/</span>
      <span className={locale === 'en' ? 'is-active' : ''}>EN</span>
    </button>
  )
}
