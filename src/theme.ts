export type ThemePreference = 'system' | 'light' | 'dark'

const storageKey = 'health-diary.theme'
const darkQuery = '(prefers-color-scheme: dark)'

function loadThemePreference(): ThemePreference {
  try {
    const saved = localStorage.getItem(storageKey)
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    // Параметры браузера могут запрещать доступ к локальному хранилищу.
  }
  return 'system'
}

let preference: ThemePreference = 'system'

export function readThemePreference() {
  return preference
}

function applyTheme(systemIsDark: boolean) {
  document.documentElement.dataset['theme'] = preference === 'system'
    ? (systemIsDark ? 'dark' : 'light')
    : preference
}

export function initializeTheme() {
  preference = loadThemePreference()
  const scheme = window.matchMedia(darkQuery)
  applyTheme(scheme.matches)
  scheme.addEventListener('change', event => { applyTheme(event.matches) })
}

export function setThemePreference(next: ThemePreference) {
  preference = next
  applyTheme(window.matchMedia(darkQuery).matches)
  try {
    localStorage.setItem(storageKey, next)
  } catch {
    // Выбор продолжает действовать до закрытия страницы.
  }
}
