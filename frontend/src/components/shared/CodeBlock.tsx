export function CodeBlock({ code, label }: { code: string; label?: string }) {
  return (
    <figure className="m-0 overflow-hidden rounded-2xl border border-line bg-[rgba(var(--deep),.6)]">
      {label && <figcaption className="border-b border-line px-4 py-2 text-xs text-faint">{label}</figcaption>}
      <pre className="m-0 overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-code">{code}</pre>
    </figure>
  )
}
