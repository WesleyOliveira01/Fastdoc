import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, ChevronDown, Clock, Sparkles, Sun, Moon } from 'lucide-react'
import { getAllCachedGuides } from '@/lib/cache'
import { useTheme } from '@/hooks/useTheme'

export function Header() {
  const [showDropdown, setShowDropdown] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const guides = getAllCachedGuides()
  const { theme, toggleTheme } = useTheme()

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <header className="border-b border-border/60 bg-background/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <Sparkles className="w-5 h-5 text-emerald-400" />
          <span className="text-emerald-400 font-bold text-lg tracking-tight">FastDoc</span>
          <span className="text-xs text-muted-foreground font-mono">AI</span>
        </Link>

        <nav className="flex items-center gap-1">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-muted/50"
          >
            Início
          </Link>

          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-muted/50"
            >
              <BookOpen className="w-4 h-4" />
              Meus Guias
              {guides.length > 0 && (
                <span className="text-[10px] bg-emerald-500/15 text-emerald-400 px-1.5 py-0.5 rounded-full font-mono">
                  {guides.length}
                </span>
              )}
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showDropdown ? 'rotate-180' : ''}`} />
            </button>

            {showDropdown && (
              <div className="absolute right-0 top-full mt-2 w-72 bg-popover border border-border rounded-xl shadow-2xl shadow-black/50 overflow-hidden animate-in fade-in-0 zoom-in-95">
                <div className="p-2 border-b border-border/60">
                  <p className="text-[11px] text-muted-foreground font-mono px-2 py-1">
                    {guides.length > 0 ? 'Últimos guias' : 'Nenhum guia ainda'}
                  </p>
                </div>
                {guides.length > 0 ? (
                  <ul className="max-h-64 overflow-y-auto">
                    {guides.slice(0, 10).map(guide => (
                      <li key={guide.slug}>
                        <Link
                          to={`/guide/${encodeURIComponent(guide.slug)}`}
                          onClick={() => setShowDropdown(false)}
                          className="flex items-center justify-between px-4 py-2.5 hover:bg-muted/50 transition-colors"
                        >
                          <span className="text-sm text-foreground truncate">{guide.title}</span>
                          <span className="text-[10px] text-muted-foreground font-mono whitespace-nowrap ml-3">
                            {new Date(guide.timestamp).toLocaleDateString('pt-BR')}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
                {guides.length > 0 && (
                  <Link
                    to="/history"
                    onClick={() => setShowDropdown(false)}
                    className="flex items-center justify-center gap-1.5 text-xs text-emerald-400/70 hover:text-emerald-300 py-2.5 border-t border-border/60 transition-colors"
                  >
                    <Clock className="w-3 h-3" />
                    Ver todos
                  </Link>
                )}
              </div>
            )}
          </div>

          <button
            onClick={toggleTheme}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-muted/50"
            aria-label={theme === 'dark' ? 'Alternar para modo claro' : 'Alternar para modo escuro'}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </nav>
      </div>
    </header>
  )
}
