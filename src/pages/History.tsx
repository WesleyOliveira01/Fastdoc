import { Link } from 'react-router-dom'
import { getAllCachedGuides } from '../lib/cache'

export function History() {
  const guides = getAllCachedGuides()

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-2xl font-bold text-gray-100 mb-8">Histórico</h1>

      {guides.length === 0 ? (
        <div className="text-center py-16">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-800/30 mb-6">
            <svg className="w-8 h-8 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="text-gray-500 text-sm mb-2">Nenhum guia gerado ainda</p>
          <Link
            to="/"
            className="text-emerald-400 hover:text-emerald-300 text-sm underline underline-offset-2"
          >
            Gerar seu primeiro guia
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {guides.map(guide => (
            <Link
              key={guide.slug}
              to={`/guide/${guide.slug}`}
              className="flex items-center justify-between p-4 rounded-xl bg-gray-900/30 border border-gray-800/40
                         hover:bg-gray-900/50 hover:border-gray-700/60 transition-all duration-200 group"
            >
              <div>
                <h3 className="text-gray-200 font-medium group-hover:text-emerald-400 transition-colors">
                  {guide.title}
                </h3>
                <p className="text-xs text-gray-600 font-mono mt-1">
                  {new Date(guide.timestamp).toLocaleDateString('pt-BR', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
              <svg className="w-4 h-4 text-gray-600 group-hover:text-emerald-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
