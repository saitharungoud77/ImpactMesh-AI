import { useTheme, type Theme } from '../../../hooks/useTheme'

const OPTIONS: { id: Theme; label: string; swatch: string }[] = [
  { id: 'dark', label: 'Dark navy', swatch: 'linear-gradient(135deg,#070B1F 55%,#4F8BFF 55%,#8B5CF6)' },
  { id: 'light', label: 'Light', swatch: 'linear-gradient(135deg,#F5F7FB 55%,#1D4ED8 55%,#4338CA)' },
]

export function ThemePicker() {
  const { theme, setTheme } = useTheme()
  return (
    <div className="grid grid-cols-2 gap-2" role="group" aria-label="Theme">
      {OPTIONS.map((o) => (
        <button key={o.id} type="button" onClick={() => setTheme(o.id)} aria-pressed={theme === o.id}
          className={`flex flex-col gap-2 rounded-xl p-2 text-left text-[13px] font-medium text-text ${
            theme === o.id ? 'border-2 border-[#6F7BFF]' : 'border border-[rgba(var(--ink),.16)]'
          }`}>
          <span className="h-9 rounded-lg border border-line" style={{ background: o.swatch }} />
          {o.label}
        </button>
      ))}
    </div>
  )
}
