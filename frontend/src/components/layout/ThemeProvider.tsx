import { useEffect, useState, type ReactNode } from 'react'
import { THEME_KEY, ThemeContext, type Theme } from '../../hooks/useTheme'

// Dark navy is the default. The choice is stored in localStorage and applied as data-theme on <html>.
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark'))
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem(THEME_KEY, theme)
  }, [theme])
  return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>
}
