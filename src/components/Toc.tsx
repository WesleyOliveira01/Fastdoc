import { useState, useEffect } from 'react'

interface TocProps {
  content: string
}

interface TocItem {
  number: number
  title: string
}

export function Toc({ content }: TocProps) {
  const [activeSection, setActiveSection] = useState<number | null>(null)
  const sections = extractSections(content)

  useEffect(() => {
    if (sections.length === 0) return

    // Define active section as the first one initially
    setActiveSection(sections[0].number)

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = parseInt(entry.target.id.replace('section-', ''), 10)
            setActiveSection(id)
          }
        }
      },
      {
        // Ativa quando a seção entra nos primeiros ~40% da tela
        rootMargin: '-80px 0px -60% 0px',
        threshold: 0,
      },
    )

    const elements: HTMLElement[] = []
    for (const { number } of sections) {
      const el = document.getElementById(`section-${number}`)
      if (el) {
        observer.observe(el)
        elements.push(el)
      }
    }

    return () => {
      for (const el of elements) observer.unobserve(el)
    }
  }, [content, sections])

  if (sections.length === 0) return null

  return (
    <nav className="sticky top-24 self-start w-56 shrink-0 hidden xl:block">
      <h3 className="text-[11px] font-mono font-semibold text-muted-foreground uppercase tracking-wider mb-3">
        Neste guia
      </h3>
      <ul className="space-y-1">
        {sections.map(({ number, title }) => (
          <li key={number}>
            <a
              href={`#section-${number}`}
              className={`group block text-xs py-1.5 border-l-2 pl-3 transition-all duration-200 ${
                activeSection === number
                  ? 'text-primary border-primary bg-primary/[0.04] font-medium'
                  : 'text-muted-foreground/60 hover:text-foreground border-border/30 hover:border-primary/40'
              }`}
            >
              <span
                className={`font-mono text-[10px] mr-1.5 transition-colors ${
                  activeSection === number ? 'text-primary' : 'text-muted-foreground/30 group-hover:text-muted-foreground/60'
                }`}
              >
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
