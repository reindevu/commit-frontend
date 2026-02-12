export type Theme = 'light' | 'dark'

export function getInitialTheme(): Theme {
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark')
}

export function subscribeToSystemTheme(onTheme: (theme: Theme) => void): () => void {
  const media = window.matchMedia('(prefers-color-scheme: dark)')
  const handler = () => onTheme(media.matches ? 'dark' : 'light')
  media.addEventListener('change', handler)
  return () => media.removeEventListener('change', handler)
}
