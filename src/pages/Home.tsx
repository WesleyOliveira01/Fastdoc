import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Sparkles, ArrowRight, History } from 'lucide-react'
import { SearchBar } from '@/components/SearchBar'
import { getAllCachedGuides } from '@/lib/cache'
import type { LanguageCode } from '@/lib/languages'

const QUICK_TECHS = ['javascript', 'python', 'react', 'angular', 'typescript', 'rust', 'go', 'css']

export function Home() {
  const navigate = useNavigate()
  const [currentLang, setCurrentLang] = useState<LanguageCode>('pt-BR')
  const guides = getAllCachedGuides()

  const handleSearch = (slug: string, lang: LanguageCode, depth?: string, focus?: string) => {
    setCurrentLang(lang)
    const params = new URLSearchParams({ lang })
    if (depth && depth !== 'intermediate') params.set('depth', depth)
    if (focus) params.set('focus', focus)
    navigate(`/guide/${encodeURIComponent(slug)}?${params.toString()}`)
  }

  const handleQuickTech = (tech: string) => {
    navigate(`/guide/${encodeURIComponent(tech)}?lang=${currentLang}`)
  }

  return (
    <div className="flex flex-col items-center px-4 py-16">
      <div className="text-center mb-12 max-w-xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/8 border border-primary/15 text-primary text-xs font-mono mb-6">
          <Sparkles className="w-3.5 h-3.5" />
          Documentação técnica com IA
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-foreground mb-4">
          <span className="text-primary">Fast</span>Doc
          <span className="text-muted-foreground font-mono text-2xl ml-2">AI</span>
        </h1>
        <p className="text-muted-foreground font-mono text-sm leading-relaxed">
          Gere guias de programação concisos no estilo{' '}
          <a
            href="https://learnxinyminutes.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary/80 hover:text-primary underline underline-offset-2"
          >
            documentação comentada
          </a>
          , usando IA.
        </p>
      </div>

      <SearchBar onSearch={handleSearch} />

      <div className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-2">
        {QUICK_TECHS.map(tech => (
          <button
            key={tech}
            onClick={() => handleQuickTech(tech)}
            className="px-4 py-2 rounded-lg bg-muted/30 border border-border/40 text-muted-foreground hover:text-primary hover:border-primary/30 font-mono text-xs transition-all duration-200"
          >
            {tech}
          </button>
        ))}
      </div>

      {guides.length > 0 && (
        <div className="w-full max-w-2xl mx-auto mt-16">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-muted-foreground" />
              <h2 className="text-sm font-semibold text-muted-foreground font-mono tracking-wide uppercase">
                Meus Guias
              </h2>
            </div>
            <Link
              to="/history"
              className="inline-flex items-center gap-1 text-xs text-primary/60 hover:text-primary transition-colors"
            >
              Ver todos ({guides.length})
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-2">
            {guides.slice(0, 5).map(guide => (
              <Link
                key={guide.slug}
                to={`/guide/${encodeURIComponent(guide.slug)}`}
                className="flex items-center justify-between p-3.5 rounded-xl bg-card border border-border/30 hover:bg-muted/40 hover:border-border/60 transition-all duration-200 group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/8 flex items-center justify-center text-primary/60 text-[10px] font-mono font-bold uppercase">
                    {guide.title.charAt(0)}
                  </div>
                  <div>
                    <span className="text-sm text-foreground/90 group-hover:text-primary transition-colors">
                      {guide.title}
                    </span>
                    <p className="text-[11px] text-muted-foreground font-mono mt-0.5">
                      {new Date(guide.timestamp).toLocaleDateString('pt-BR', {
                        day: 'numeric',
                        month: 'short',
                      })}
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
