import { useRef, useEffect, useState, useCallback } from 'react'
import Markdown from 'react-markdown'
import rehypeHighlight from 'rehype-highlight'
import { Copy, Check } from 'lucide-react'

interface CodeViewerProps {
  content: string
}

function extractText(children: React.ReactNode): string {
  if (typeof children === 'string' || typeof children === 'number') {
    return String(children)
  }
  if (Array.isArray(children)) {
    return children.map(extractText).join('')
  }
  if (children && typeof children === 'object' && 'props' in children) {
    return extractText((children as any).props.children)
  }
  return ''
}

function CodeBlock({ codeText, lineCount, children }: { codeText: string; lineCount: number; children: React.ReactNode }) {
  const [copied, setCopied] = useState(false)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    }
  }, [])

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(codeText)
    } catch { /* clipboard write not available */ }
    setCopied(true)
    timeoutRef.current = setTimeout(() => setCopied(false), 2000)
  }, [codeText])

  return (
    <div className="relative group">
      <button
        onClick={handleCopy}
        className="absolute top-3 right-3 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-background/80 border border-border/30 text-xs text-muted-foreground hover:text-foreground backdrop-blur-sm"
      >
        {copied ? (
          <>
            <Check className="w-3.5 h-3.5" />
            <span>Copiado!</span>
          </>
        ) : (
          <Copy className="w-3.5 h-3.5" />
        )}
      </button>
      <pre className="!bg-muted/60 !border !border-border/50 !rounded-xl !p-0 !my-6 overflow-hidden !w-full">
        <div className="flex">
          <div className="inline-flex flex-col items-end pr-4 select-none text-[11px] leading-relaxed text-muted-foreground/30 border-r border-border/20 mr-4 py-4">
            {Array.from({ length: lineCount }, (_, i) => (
              <span key={i}>{i + 1}</span>
            ))}
          </div>
          <div className="overflow-x-auto flex-1 min-w-0">
            {children}
          </div>
        </div>
      </pre>
    </div>
  )
}

export function CodeViewer({ content }: CodeViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!containerRef.current) return
    containerRef.current.querySelectorAll('pre code').forEach((code) => {
      const text = code.textContent || ''
      const match = text.match(/\/\/\/\/\/\s*(\d+)\./)
      if (match) {
        const pre = code.closest('pre')
        if (pre && !pre.id) {
          pre.id = `section-${match[1]}`
          pre.style.scrollMarginTop = '96px'
        }
      }
    })
  }, [content])

  return (
    <div ref={containerRef} className="prose prose-invert max-w-none">
      <Markdown
        rehypePlugins={[rehypeHighlight]}
        components={{
          pre({ children }) {
            const codeText = extractText(children)
            const lines = codeText.split('\n')
            const lineCount = lines.length > 0 && lines[lines.length - 1] === '' ? lines.length - 1 : lines.length
            return <CodeBlock codeText={codeText} lineCount={lineCount}>{children}</CodeBlock>
          },
          code({ className, children, ...props }) {
            const isInline = !className
            if (isInline) {
              return (
                <code className="px-1.5 py-0.5 bg-muted/60 rounded text-primary text-sm" {...props}>
                  {children}
                </code>
              )
            }
            return (
              <code className={`${className} !block !px-5 !py-4 !text-sm !leading-relaxed`} {...props}>
                {children}
              </code>
            )
          },
          h1({ children }) {
            return <h1 className="text-2xl font-bold text-foreground mt-8 mb-4 border-b border-border pb-2">{children}</h1>
          },
          h2({ children }) {
            return <h2 className="text-xl font-semibold text-foreground/90 mt-8 mb-3">{children}</h2>
          },
          h3({ children }) {
            return <h3 className="text-lg font-medium text-foreground/80 mt-6 mb-2">{children}</h3>
          },
          p({ children }) {
            return <p className="text-muted-foreground leading-relaxed mb-4">{children}</p>
          },
          a({ href, children }) {
            return (
              <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80 underline underline-offset-2">
                {children}
              </a>
            )
          },
          ul({ children }) {
            return <ul className="text-muted-foreground space-y-1 mb-4 list-disc list-inside">{children}</ul>
          },
          li({ children }) {
            return <li>{children}</li>
          },
          hr() {
            return <hr className="border-border my-8" />
          },
        }}
      >
        {content}
      </Markdown>
    </div>
  )
}
