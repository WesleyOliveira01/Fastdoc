import Markdown from 'react-markdown'
import rehypeHighlight from 'rehype-highlight'

interface CodeViewerProps {
  content: string
}

export function CodeViewer({ content }: CodeViewerProps) {
  return (
    <div className="prose prose-invert max-w-none">
      <Markdown
        rehypePlugins={[rehypeHighlight]}
        components={{
          pre({ children }) {
            return <pre className="!bg-gray-900/60 !border !border-gray-800/50 !rounded-xl !p-0 !my-6 overflow-hidden">{children}</pre>
          },
          code({ className, children, ...props }) {
            const isInline = !className
            if (isInline) {
              return (
                <code className="px-1.5 py-0.5 bg-gray-800/60 rounded text-emerald-300 text-sm" {...props}>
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
            return <h1 className="text-2xl font-bold text-gray-100 mt-8 mb-4 border-b border-gray-800 pb-2">{children}</h1>
          },
          h2({ children }) {
            return <h2 className="text-xl font-semibold text-gray-200 mt-8 mb-3">{children}</h2>
          },
          h3({ children }) {
            return <h3 className="text-lg font-medium text-gray-300 mt-6 mb-2">{children}</h3>
          },
          p({ children }) {
            return <p className="text-gray-400 leading-relaxed mb-4">{children}</p>
          },
          a({ href, children }) {
            return (
              <a href={href} target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:text-emerald-300 underline underline-offset-2">
                {children}
              </a>
            )
          },
          ul({ children }) {
            return <ul className="text-gray-400 space-y-1 mb-4 list-disc list-inside">{children}</ul>
          },
          li({ children }) {
            return <li>{children}</li>
          },
          hr() {
            return <hr className="border-gray-800 my-8" />
          },
        }}
      >
        {content}
      </Markdown>
    </div>
  )
}
