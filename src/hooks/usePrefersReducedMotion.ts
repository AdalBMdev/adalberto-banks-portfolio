import { useSyncExternalStore } from 'react'

const mediaQuery = '(prefers-reduced-motion: reduce)'

const getSnapshot = () =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia(mediaQuery).matches
    : false

const getServerSnapshot = () => false

const subscribe = (onStoreChange: () => void) => {
  if (typeof window.matchMedia !== 'function') return () => undefined

  const media = window.matchMedia(mediaQuery)
  media.addEventListener('change', onStoreChange)
  return () => media.removeEventListener('change', onStoreChange)
}

export function usePrefersReducedMotion() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
