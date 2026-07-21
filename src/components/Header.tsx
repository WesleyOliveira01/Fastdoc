import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getAllCachedGuides } from '../lib/cache'

export function Header() {
  const [showDropdown, setShowDropdown] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const guides = getAllCachedGuides()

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
    <header className="border-b border-gray-800/60 bg-gray-950/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <span className="text-emerald-400 font-bold text-lg tracking-tight">
            FastDoc
          </span>
          <span className="text-xs text-gray-500 font-mono">AI</span>
        </Link>

        <nav className="flex items-center gap-6 text-sm">
          <Link to="/" className="text-gray-400 hover:text-gray-200 transition-colors">
            Início
          </Link>

          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="flex items-center gap-1.5 text-gray-400 hover:text-gray-200 transition-colors"
            >
              Meus Guias
              {guides.length > 0 && (
                <span className="text-[10px] bg-emerald-500/15 text-emerald-400 px-1.5 py-0.5 rounded-full font-mono">
                  {guides.length}
                </span>
              )}
            </button>

            {showDropdown && (
              <div className="absolute right-0 top-full mt-2 w-72 bg-gray-900 border border-gray-800 rounded-xl shadow-2xl shadow-black/50 overflow-hidden">
                <div className="p-2 border-b border-gray-800/60">
                  <p className="text-[11px] text-gray-500 font-mono px-2 py-1">
                    {guides.length > 0 ? 'Últimos guias' : 'Nenhum guia ainda'}
                  </p>
                </div>
                {guides.length > 0 ? (
                  <ul className="max-h-64 overflow-y-auto">
                    {guides.slice(0, 10).map(guide => (
                      <li key={guide.slug}>
                        <Link
                          to={`/guide/${guide.slug}`}
                          onClick={() => setShowDropdown(false)}
                          className="flex items-center justify-between px-4 py-2.5 hover:bg-gray-800/40 transition-colors"
                        >
                          <span className="text-sm text-gray-300 truncate">{guide.title}</span>
                          <span className="text-[10px] text-gray-600 font-mono whitespace-nowrap ml-3">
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
                    className="block text-center text-xs text-emerald-400/70 hover:text-emerald-300 py-2.5 border-t border-gray-800/60 transition-colors"
                  >
                    Ver todos
                  </Link>
                )}
              </div>
            )}
          </div>
        </nav>
      </div>
    </header>
  )
}
