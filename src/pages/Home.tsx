import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { SearchBar } from '../components/SearchBar'
import { getAllCachedGuides } from '../lib/cache'
import type { LanguageCode } from '../lib/languages'

export function Home() {
  const navigate = useNavigate()
  const [currentLang, setCurrentLang] = useState<LanguageCode>('pt-BR')
  const guides = getAllCachedGuides()

  const handleSearch = (slug: string, lang: LanguageCode) => {
    setCurrentLang(lang)
    navigate(`/guide/${slug}?lang=${lang}`)
  }

  return (
    <div className="flex flex-col items-center px-4 py-16">
      <div className="text-center mb-12 max-w-xl">
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-gray-100 mb-4">
          <span className="text-emerald-400">Fast</span>Doc
          <span className="text-gray-500 font-mono text-2xl ml-2">AI</span>
        </h1>
        <p className="text-gray-500 font-mono text-sm leading-relaxed">
          Gere guias de programação concisos no estilo{' '}
          <a
            href="https://learnxinyminutes.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-400/80 hover:text-emerald-300 underline underline-offset-2"
          >
            Learn X in Y Minutes
          </a>
          , usando IA.
        </p>
      </div>

      <SearchBar onSearch={handleSearch} />

      <div className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-3">
        {['javascript', 'python', 'react', 'angular', 'typescript', 'rust', 'go', 'css'].map(tech => (
          <button
            key={tech}
            onClick={() => handleSearch(tech, currentLang)}
            className="px-4 py-2 rounded-lg bg-gray-900/40 border border-gray-800/50
                       text-gray-400 hover:text-emerald-400 hover:border-emerald-500/30
                       font-mono text-xs transition-all duration-200"
          >
            {tech}
          </button>
        ))}
      </div>

      {guides.length > 0 && (
        <div className="w-full max-w-2xl mx-auto mt-16">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-400 font-mono tracking-wide uppercase">
              Meus Guias
            </h2>
            <Link
              to="/history"
              className="text-xs text-emerald-400/60 hover:text-emerald-300 transition-colors"
            >
              Ver todos ({guides.length})
            </Link>
          </div>
          <div className="space-y-2">
            {guides.slice(0, 5).map(guide => (
              <Link
                key={guide.slug}
                to={`/guide/${guide.slug}`}
                className="flex items-center justify-between p-3.5 rounded-xl bg-gray-900/25 border border-gray-800/30
                           hover:bg-gray-900/40 hover:border-gray-700/50 transition-all duration-200 group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/8 flex items-center justify-center text-emerald-400/60 text-[10px] font-mono font-bold uppercase">
                    {guide.title.charAt(0)}
                  </div>
                  <div>
                    <span className="text-sm text-gray-300 group-hover:text-emerald-400 transition-colors">
                      {guide.title}
                    </span>
                    <p className="text-[11px] text-gray-600 font-mono mt-0.5">
                      {new Date(guide.timestamp).toLocaleDateString('pt-BR', {
                        day: 'numeric',
                        month: 'short',
                      })}
                    </p>
                  </div>
                </div>
                <svg className="w-4 h-4 text-gray-600 group-hover:text-emerald-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
