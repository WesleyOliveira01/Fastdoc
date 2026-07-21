interface TocProps {
  content: string
}

interface TocItem {
  number: number
  title: string
}

export function Toc({ content }: TocProps) {
  const sections = extractSections(content)
  if (sections.length === 0) return null

  return (
    <nav className="sticky top-24 self-start w-56 shrink-0 hidden xl:block">
      <h3 className="text-[11px] font-mono font-semibold text-muted-foreground uppercase tracking-wider mb-3">
        Neste guia
      </h3>
      <ul className="space-y-1.5">
        {sections.map(({ number, title }) => (
          <li key={number}>
            <a
              href={`#section-${number}`}
              className="block text-xs text-muted-foreground/70 hover:text-primary py-1 border-l-2 border-border/40 hover:border-primary/60 pl-3 transition-all duration-200"
            >
              <span className="font-mono text-[10px] text-muted-foreground/40 mr-1.5">
                {String(number).padStart(2, '0')}
              </span>
              {title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

function extractSections(content: string): TocItem[] {
  const regex = /\/\/\/\/\/\s*(\d+)\.\s*(.*?)\s*\/\/\/\/\//g
  const sections: TocItem[] = []
  let match: RegExpExecArray | null

  while ((match = regex.exec(content)) !== null) {
    sections.push({
      number: parseInt(match[1], 10),
      title: match[2].trim(),
    })
  }

  return sections
}

