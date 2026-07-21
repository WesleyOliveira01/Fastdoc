import { useEffect } from 'react'
import { useParams, useSearchParams, Link } from 'react-router-dom'
import { useGenerateGuide } from '../hooks/useGenerateGuide'
import { CodeViewer } from '../components/CodeViewer'

export function Guide() {
  const { slug } = useParams<{ slug: string }>()
  const [searchParams] = useSearchParams()
  const lang = searchParams.get('lang') || 'pt-BR'
  const { content, title, isLoading, error, generate } = useGenerateGuide()

  useEffect(() => {
    if (slug) generate(slug, lang)
  }, [slug, lang, generate])

  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-500/10 mb-6">
          <svg className="w-8 h-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
          </svg>
        </div>
        <h2 className="text-xl font-semibold text-gray-300 mb-2">Erro ao gerar guia</h2>
        <p className="text-gray-500 text-sm mb-6 max-w-md mx-auto">{error}</p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-500/10 text-emerald-400
                     hover:bg-emerald-500/20 text-sm transition-all duration-200"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Tentar novamente
        </Link>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-gray-500 hover:text-gray-300 text-xs font-mono transition-colors mb-3"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              voltar
            </Link>
            <h1 className="text-2xl font-bold text-gray-100">
              {slug?.charAt(0).toUpperCase()}{slug?.slice(1)}
            </h1>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono text-emerald-500/60 bg-emerald-500/5 px-3 py-1.5 rounded-full border border-emerald-500/10">
            <svg className="animate-spin w-3.5 h-3.5" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            gerando...
          </div>
        </div>

        <div className="rounded-xl bg-gray-900/30 border border-gray-800/40 p-6 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs text-gray-500 font-mono">IA está gerando seu guia</span>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs text-gray-600 font-mono">
              <span className="text-emerald-400/70">➜</span>
              <span>Analisando tecnologia: <span className="text-gray-400">{slug}</span></span>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-600 font-mono">
              <span className="text-emerald-400/70">➜</span>
              <span>Estruturando seções do guia</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-600 font-mono">
              <span className="text-emerald-400/70">➜</span>
              <span>Gerando exemplos de código comentados</span>
            </div>
          </div>
        </div>

        <div className="animate-pulse space-y-5">
          <div className="h-5 w-2/3 bg-gray-800/40 rounded-lg" />
          <div className="space-y-2">
            <div className="h-3.5 bg-gray-800/25 rounded w-full" />
            <div className="h-3.5 bg-gray-800/25 rounded w-5/6" />
            <div className="h-3.5 bg-gray-800/25 rounded w-4/6" />
          </div>
          <div className="h-48 bg-gray-800/20 rounded-xl border border-gray-800/30" />
          <div className="space-y-2">
            <div className="h-3.5 bg-gray-800/25 rounded w-full" />
            <div className="h-3.5 bg-gray-800/25 rounded w-3/4" />
            <div className="h-3.5 bg-gray-800/25 rounded w-2/3" />
          </div>
        </div>
      </div>
    )
  }

  if (!content) return null

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-gray-500 hover:text-gray-300 text-xs font-mono transition-colors mb-2"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            voltar
          </Link>
          <h1 className="text-2xl font-bold text-gray-100">{title}</h1>
        </div>
        <span className="text-xs font-mono text-emerald-500/60 bg-emerald-500/5 px-3 py-1 rounded-full border border-emerald-500/10">
          gerado por IA
        </span>
      </div>

      <CodeViewer content={content} />
    </div>
  )
}
