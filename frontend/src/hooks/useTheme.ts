import { createContext, useContext } from 'react'

export type Theme = 'dark' | 'light'

export const THEME_KEY = 'impactmesh.theme'

export const ThemeContext = createContext<{ theme: Theme; setTheme: (t: Theme) => void }>({
  theme: 'dark',
  setTheme: () => {},
})

// The current theme and its setter; ThemeProvider (components/layout) supplies them.
export const useTheme = () => useContext(ThemeContext)
