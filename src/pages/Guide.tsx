import { useEffect, useCallback, useState, useRef } from 'react'
import { useParams, useSearchParams, Link, useNavigate } from 'react-router-dom'
import {
  Loader2, ArrowLeft, Terminal, BookOpen, Code2, Layers,
  Zap, DraftingCompass, Rocket, Package, CheckCircle2, Sparkles,
  Trash2, RefreshCw, Download, Printer, Search, ChevronUp, ChevronDown, X,
} from 'lucide-react'
import { useGenerateGuide } from '@/hooks/useGenerateGuide'
import { useProgressTracker, PROGRESS_MESSAGES } from '@/hooks/useProgressTracker'
import { CodeViewer } from '@/components/CodeViewer'
import { Toc } from '@/components/Toc'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { removeCachedGuide } from '@/lib/cache'
import { getRelatedTechs } from '@/lib/related'

const STAGE_ICONS = [
  Terminal, BookOpen, Code2, Layers,
  Zap, DraftingCompass, Rocket, Package, CheckCircle2, Sparkles,
]

const HIGHLIGHT_CLASS = 'bg-yellow-400/30 text-foreground rounded px-0.5'
const HIGHLIGHT_ACTIVE_CLASS = 'bg-yellow-400/60 text-foreground rounded px-0.5 font-bold'

export function Guide() {
  const { slug } = useParams<{ slug: string }>()
  const [searchParams] = useSearchParams()
  const lang = searchParams.get('lang') || 'pt-BR'
  const depth = searchParams.get('depth') || undefined
  const focus = searchParams.get('focus') || undefined
  const navigate = useNavigate()
  const { content, title, isLoading, generate } = useGenerateGuide()
  const stage = useProgressTracker(content)
  const contentRef = useRef<HTMLDivElement>(null)

  // Search state
  const [searchQuery, setSearchQuery] = useState('')
  const [showSearch, setShowSearch] = useState(false)
  const [matchCount, setMatchCount] = useState(0)
  const [currentMatch, setCurrentMatch] = useState(0)

  // Export dropdown state
  const [showExport, setShowExport] = useState(false)
  const exportRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (slug) generate(slug, lang, depth, focus)
  }, [slug, lang, depth, focus, generate])

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (exportRef.current && !exportRef.current.contains(e.target as Node)) {
        setShowExport(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Search highlight logic
  useEffect(() => {
    if (!contentRef.current || !searchQuery) {
      setMatchCount(0)
      setCurrentMatch(0)
      return
    }

    const container = contentRef.current
    const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, null)
    const textNodes: Text[] = []
    while (walker.nextNode()) {
      const node = walker.currentNode as Text
      if (node.textContent && node.parentElement?.closest('nav, .toc, .no-search')) continue
      textNodes.push(node)
    }

    // Remove existing highlights
    container.querySelectorAll('mark.search-hl, mark.search-hl-active').forEach(m => {
      const parent = m.parentNode
      if (parent) {
        parent.replaceChild(document.createTextNode(m.textContent || ''), m)
        parent.normalize()
      }
    })

    if (!searchQuery) return

    const query = searchQuery.toLowerCase()
    let count = 0

    for (const node of textNodes) {
      const text = node.textContent || ''
      const lower = text.toLowerCase()
      let idx = lower.indexOf(query)
      if (idx === -1) continue

      const fragment = document.createDocumentFragment()
      let last = 0

      while (idx !== -1) {
        count++
        fragment.appendChild(document.createTextNode(text.slice(last, idx)))
        const mark = document.createElement('mark')
        mark.className = `search-hl ${HIGHLIGHT_CLASS}`
        mark.textContent = text.slice(idx, idx + query.length)
        fragment.appendChild(mark)
        last = idx + query.length
        idx = lower.indexOf(query, last)
      }

      fragment.appendChild(document.createTextNode(text.slice(last)))
      node.parentNode?.replaceChild(fragment, node)
    }

    setMatchCount(count)
    setCurrentMatch(count > 0 ? 1 : 0)
  }, [searchQuery, content])

  // Navigate between search matches
  const goToMatch = useCallback((dir: 'next' | 'prev') => {
    const marks = contentRef.current?.querySelectorAll('mark.search-hl, mark.search-hl-active')
    if (!marks || marks.length === 0) return

    const currentIdx = dir === 'next'
      ? currentMatch % marks.length
      : (currentMatch - 2 + marks.length) % marks.length

    marks.forEach(m => m.className = `search-hl ${HIGHLIGHT_CLASS}`)
    const target = marks[currentIdx] as HTMLElement
    if (target) {
      target.className = `search-hl-active ${HIGHLIGHT_ACTIVE_CLASS}`
      target.scrollIntoView({ behavior: 'smooth', block: 'center' })
      setCurrentMatch(currentIdx + 1)
    }
  }, [currentMatch])

  const handleExportMd = useCallback(() => {
    if (!content || !slug) return
    const date = new Date().toISOString().split('T')[0]
    const header = `# ${title || slug}\n> Gerado por FastDoc AI em ${date}\n\n`
    const blob = new Blob([header + content], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${slug}-guia.md`
    a.click()
    URL.revokeObjectURL(url)
    setShowExport(false)
  }, [content, slug, title])

  const handlePrint = useCallback(() => {
    window.print()
    setShowExport(false)
  }, [])

  const handleRegenerate = useCallback(() => {
    if (slug) generate(slug, lang)
  }, [slug, lang, generate])

  const handleDelete = useCallback(() => {
    if (slug) {
      removeCachedGuide(slug, lang)
      navigate('/')
    }
  }, [slug, lang, navigate])

  const StageIcon = STAGE_ICONS[stage]
  const related = content && slug ? getRelatedTechs(slug) : []

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground text-xs font-mono transition-colors mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            voltar
          </Link>
          <h1 className="text-2xl font-bold text-foreground">
            {content ? title : (slug ? slug.charAt(0).toUpperCase() + slug.slice(1) : '')}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          {content && !isLoading && (
            <>
              <button
                onClick={() => setShowSearch(!showSearch)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs transition-all duration-200 ${
                  showSearch
                    ? 'text-primary border-primary/30 bg-primary/10'
                    : 'text-muted-foreground/50 hover:text-foreground border-transparent hover:border-border/40'
                }`}
                title="Buscar no guia"
              >
                <Search className="w-3.5 h-3.5" />
              </button>

              <div className="relative" ref={exportRef}>
                <button
                  onClick={() => setShowExport(!showExport)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-muted-foreground/50 hover:text-foreground border border-transparent hover:border-border/40 text-xs transition-all duration-200"
                  title="Exportar guia"
                >
                  <Download className="w-3.5 h-3.5" />
                  exportar
                </button>

                {showExport && (
                  <div className="absolute right-0 top-full mt-2 w-48 bg-popover border border-border rounded-xl shadow-2xl shadow-black/50 overflow-hidden z-50">
                    <button
                      onClick={handleExportMd}
                      className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-foreground hover:bg-muted/50 transition-colors"
                    >
                      <Download className="w-4 h-4 text-muted-foreground" />
                      <div className="text-left">
                        <p className="text-sm">Baixar .md</p>
                        <p className="text-[10px] text-muted-foreground font-mono">Markdown puro</p>
                      </div>
                    </button>
                    <button
                      onClick={handlePrint}
                      className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-foreground hover:bg-muted/50 transition-colors border-t border-border/60"
                    >
                      <Printer className="w-4 h-4 text-muted-foreground" />
                      <div className="text-left">
                        <p className="text-sm">Imprimir / PDF</p>
                        <p className="text-[10px] text-muted-foreground font-mono">Salvar como PDF</p>
                      </div>
                    </button>
                  </div>
                )}
              </div>

              <button
                onClick={handleDelete}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-muted-foreground/50 hover:text-destructive hover:bg-destructive/10 border border-transparent hover:border-destructive/20 text-xs transition-all duration-200"
                title="Remover guia"
              >
                <Trash2 className="w-3.5 h-3.5" />
                remover
              </button>
              <button
                onClick={handleRegenerate}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-muted-foreground/60 hover:text-primary hover:bg-primary/10 border border-transparent hover:border-primary/20 text-xs transition-all duration-200"
                title="Gerar novamente"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                gerar novamente
              </button>
            </>
          )}
          {isLoading ? (
            <Badge variant="outline" className="gap-1.5 text-primary/70 border-primary/20">
              <Loader2 className="w-3 h-3 animate-spin" />
              gerando...
            </Badge>
          ) : content ? (
            <Badge variant="outline" className="text-primary/70 border-primary/20 font-mono text-[10px]">
              gerado por IA
            </Badge>
          ) : null}
        </div>
      </div>

      {/* Search bar */}
      {showSearch && content && !isLoading && (
        <div className="rounded-xl bg-card border border-border/40 p-4 mb-4 no-print">
          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/50" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar no guia..."
                className="w-full h-10 pl-10 pr-4 rounded-lg bg-muted/50 border border-border/40 text-sm text-foreground placeholder:text-muted-foreground/40 outline-none focus:border-primary/40 transition-colors"
                autoFocus
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground/40 hover:text-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {searchQuery && matchCount > 0 && (
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs text-muted-foreground font-mono whitespace-nowrap">
                  {currentMatch} de {matchCount}
                </span>
                <button
                  onClick={() => goToMatch('prev')}
                  className="p-1.5 rounded-lg text-muted-foreground/50 hover:text-foreground hover:bg-muted/50 transition-colors"
                >
                  <ChevronUp className="w-4 h-4" />
                </button>
                <button
                  onClick={() => goToMatch('next')}
                  className="p-1.5 rounded-lg text-muted-foreground/50 hover:text-foreground hover:bg-muted/50 transition-colors"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>
            )}

            {searchQuery && matchCount === 0 && (
              <span className="text-xs text-muted-foreground font-mono shrink-0">Nenhum resultado</span>
            )}
          </div>
        </div>
      )}

      {/* Loading overlay: imagem + mensagem customizada por estágio */}
      {isLoading && (
        <div className="rounded-xl bg-card border border-border/40 p-8 mb-6">
          <div className="flex flex-col items-center gap-4">
            <div className="relative">
              <div className="absolute inset-0 bg-primary/10 rounded-full blur-xl animate-pulse" />
              <div className="relative w-16 h-16 rounded-full bg-primary/8 border border-primary/15 flex items-center justify-center">
                <StageIcon className="w-7 h-7 text-primary animate-pulse" />
              </div>
            </div>
            <p className="text-sm text-muted-foreground font-mono text-center max-w-md">
              {PROGRESS_MESSAGES[stage]}
            </p>
            <div className="flex items-center gap-1.5">
              {PROGRESS_MESSAGES.map((_, i) => (
                <span
                  key={i}
                  className={`w-1.5 h-1.5 rounded-full transition-all duration-500 ${
                    i === stage
                      ? 'bg-primary w-3'
                      : i < stage
                        ? 'bg-primary/40'
                        : 'bg-border'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Área de conteúdo: skeleton ou guia completo */}
      {!content ? (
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
      ) : (
        <>
          <div className="flex gap-8">
            <div ref={contentRef} className="min-w-0 flex-1">
              <CodeViewer content={content} />
            </div>
            <Toc content={content} />
          </div>

          {/* Tecnologias relacionadas */}
          {related.length > 0 && (
            <div className="mt-16 pt-8 border-t border-border/40 no-print">
              <h2 className="text-sm font-semibold text-foreground font-mono mb-4">
                Tecnologias relacionadas
              </h2>
              <p className="text-xs text-muted-foreground font-mono mb-4">
                Aprofunde seus estudos com guias de tecnologias complementares:
              </p>
              <div className="flex flex-wrap gap-2">
                {related.map((tech) => (
                  <Link
                    key={tech}
                    to={`/guide/${encodeURIComponent(tech)}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary/8 border border-primary/15 text-primary hover:bg-primary/15 hover:border-primary/30 text-xs font-mono transition-all duration-200"
                  >
                    <Sparkles className="w-3 h-3" />
                    {tech}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
