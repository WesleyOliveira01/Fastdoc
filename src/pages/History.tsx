import { useState } from 'react'
import { Link } from 'react-router-dom'
import { History as HistoryIcon, Clock, FileText, Trash2 } from 'lucide-react'
import { getAllCachedGuides, removeCachedGuide } from '@/lib/cache'

export function History() {
  const [, setVersion] = useState(0)
  const guides = getAllCachedGuides()

  const handleDelete = (slug: string, lang: string, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    removeCachedGuide(slug, lang)
    setVersion(v => v + 1)
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-primary/8 flex items-center justify-center">
          <HistoryIcon className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Histórico</h1>
          <p className="text-sm text-muted-foreground font-mono">
            {guides.length} {guides.length === 1 ? 'guia salvo' : 'guias salvos'} no cache local
          </p>
        </div>
      </div>

      {guides.length === 0 ? (
        <div className="text-center py-16">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted/30 mb-6">
            <Clock className="w-8 h-8 text-muted-foreground/50" />
          </div>
          <p className="text-muted-foreground text-sm mb-2">Nenhum guia gerado ainda</p>
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-primary hover:text-primary/80 underline underline-offset-2 transition-colors">
            Gerar seu primeiro guia
          </Link>
        </div>
      ) : (
        <div className="space-y-2">
          {guides.map(guide => (
            <div
              key={`${guide.slug}-${guide.lang}`}
              className="group flex items-center justify-between p-4 rounded-xl bg-card border border-border/30 hover:bg-muted/40 hover:border-border/60 transition-all duration-200"
            >
              <Link
                to={`/guide/${encodeURIComponent(guide.slug)}`}
                className="flex items-center gap-4 flex-1 min-w-0"
              >
                <div className="w-9 h-9 rounded-lg bg-primary/8 flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4 text-primary/60" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-medium text-foreground/90 group-hover:text-primary transition-colors truncate">
                    {guide.title}
                  </h3>
                  <p className="text-xs text-muted-foreground font-mono mt-0.5">
                    {new Date(guide.timestamp).toLocaleDateString('pt-BR', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              </Link>

              <button
                onClick={(e) => handleDelete(guide.slug, guide.lang, e)}
                className="ml-3 p-2 rounded-lg text-muted-foreground/30 hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-all duration-200"
                title="Remover guia"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
