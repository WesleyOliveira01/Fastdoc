import { useEffect } from 'react'
import { useParams, useSearchParams, Link } from 'react-router-dom'
import { Loader2, ArrowLeft, AlertCircle } from 'lucide-react'
import { useGenerateGuide } from '@/hooks/useGenerateGuide'
import { CodeViewer } from '@/components/CodeViewer'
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

  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-destructive/10 mb-6">
          <AlertCircle className="w-8 h-8 text-destructive" />
        </div>
        <h2 className="text-xl font-semibold text-foreground/90 mb-2">Erro ao gerar guia</h2>
        <p className="text-muted-foreground text-sm mb-6 max-w-md mx-auto">{error}</p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 text-sm transition-all duration-200"
        >
          <ArrowLeft className="w-4 h-4" />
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
              className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground text-xs font-mono transition-colors mb-3"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              voltar
            </Link>
            <h1 className="text-2xl font-bold text-foreground">
              {slug?.charAt(0).toUpperCase()}{slug?.slice(1)}
            </h1>
          </div>
          <Badge variant="outline" className="gap-1.5 text-primary/70 border-primary/20">
            <Loader2 className="w-3 h-3 animate-spin" />
            gerando...
          </Badge>
        </div>

        <div className="rounded-xl bg-card border border-border/40 p-6 mb-6">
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

  if (!content) return null

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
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

      <CodeViewer content={content} />
    </div>
  )
}
