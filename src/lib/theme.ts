export type Theme = 'dark' | 'light'
const KEY = 'jiu-rat-theme'

// a escolha fica no aparelho; sem nada salvo, o app é escuro
export function savedTheme(): Theme {
  try {
    return localStorage.getItem(KEY) === 'light' ? 'light' : 'dark'
  } catch {
    return 'dark'
  }
}

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#f4f4f5' : '#0b0c0d')
  try {
    localStorage.setItem(KEY, theme)
  } catch {
    // sem armazenamento, vale só até recarregar
  }
}
