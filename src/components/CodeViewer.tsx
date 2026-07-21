import { useRef, useEffect } from 'react'
import Markdown from 'react-markdown'
import rehypeHighlight from 'rehype-highlight'

interface CodeViewerProps {
  content: string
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
            return <pre className="!bg-muted/60 !border !border-border/50 !rounded-xl !p-0 !my-6 overflow-x-auto !w-full">{children}</pre>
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
