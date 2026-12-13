import { SUGGESTIONS } from './suggestions'

export function SuggestedCommands({ onPick }: { onPick: (text: string) => void }) {
  return (
    <section>
      <h2 className="text-base font-semibold">Suggested commands</h2>
      <ul className="mt-3 grid list-none gap-2 p-0">
        {SUGGESTIONS.map((s) => (
          <li key={s}>
            <button type="button" onClick={() => onPick(s)}
              className="w-full rounded-2xl border border-line bg-transparent p-3 text-left text-sm text-muted hover:bg-tint hover:text-text">
              {s}
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
