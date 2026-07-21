import { useEffect, useCallback } from 'react'
import { useParams, useSearchParams, Link } from 'react-router-dom'
import { Loader2, ArrowLeft, RefreshCw } from 'lucide-react'
import { useGenerateGuide } from '@/hooks/useGenerateGuide'
import { CodeViewer } from '@/components/CodeViewer'
import { Toc } from '@/components/Toc'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'

export function Guide() {
  const { slug } = useParams<{ slug: string }>()
  const [searchParams] = useSearchParams()
  const lang = searchParams.get('lang') || 'pt-BR'
  const { content, title, isLoading, error, generate } = useGenerateGuide()

  useEffect(() => {
    if (slug) generate(slug, lang)
  }, [slug, lang, generate])

  const handleRetry = useCallback(() => {
    if (slug) generate(slug, lang)
  }, [slug, lang, generate])

  // Enquanto não tem conteúdo, mostra loading — mesmo se houve erro
  if (!content) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground text-xs font-mono transition-colors mb-3"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              voltar
            </Link>
            <h1 className="text-2xl font-bold text-foreground">
              {slug?.charAt(0).toUpperCase()}{slug?.slice(1)}
            </h1>
          </div>
          {isLoading && (
            <Badge variant="outline" className="gap-1.5 text-primary/70 border-primary/20">
              <Loader2 className="w-3 h-3 animate-spin" />
              gerando...
            </Badge>
          )}
        </div>

        <div className="rounded-xl bg-card border border-border/40 p-6 mb-6">
          {isLoading ? (
            <>
              <div className="flex items-center gap-3 mb-4">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                <span className="text-xs text-muted-foreground font-mono">IA está gerando seu guia</span>
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs text-muted-foreground/70 font-mono">
                  <span className="text-primary/70">➜</span>
                  <span>Analisando tecnologia: <span className="text-foreground/60">{slug}</span></span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground/70 font-mono">
                  <span className="text-primary/70">➜</span>
                  <span>Estruturando seções do guia</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground/70 font-mono">
                  <span className="text-primary/70">➜</span>
                  <span>Gerando exemplos de código comentados</span>
                </div>
              </div>
            </>
          ) : error ? (
            <div className="flex flex-col items-center gap-3 py-4">
              <p className="text-xs text-muted-foreground text-center max-w-md">{error}</p>
              <button
                onClick={handleRetry}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 text-xs transition-all duration-200"
              >
                <RefreshCw className="w-3 h-3" />
                Tentar novamente
              </button>
            </div>
          ) : null}
        </div>

        <div className="space-y-5">
          <Skeleton className="h-5 w-2/3" />
          <div className="space-y-2">
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="h-3.5 w-5/6" />
            <Skeleton className="h-3.5 w-4/6" />
          </div>
          <Skeleton className="h-48 rounded-xl" />
          <div className="space-y-2">
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="h-3.5 w-3/4" />
            <Skeleton className="h-3.5 w-2/3" />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground text-xs font-mono transition-colors mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            voltar
          </Link>
          <h1 className="text-2xl font-bold text-foreground">{title}</h1>
        </div>
        <Badge variant="outline" className="text-primary/70 border-primary/20 font-mono text-[10px]">
          gerado por IA
        </Badge>
      </div>

      <div className="flex gap-8">
        <div className="min-w-0 flex-1">
          <CodeViewer content={content} />
        </div>
        <Toc content={content} />
      </div>
    </div>
  )
}
