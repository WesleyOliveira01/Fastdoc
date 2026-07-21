import { useState, type FormEvent } from 'react'
import { LANGUAGES, type LanguageCode } from '../lib/languages'

interface SearchBarProps {
  onSearch: (query: string, lang: LanguageCode) => void
  isLoading?: boolean
  placeholder?: string
}

export function SearchBar({ onSearch, isLoading, placeholder }: SearchBarProps) {
  const [value, setValue] = useState('')
  const [lang, setLang] = useState<LanguageCode>('pt-BR')

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = value.trim()
    if (trimmed && !isLoading) {
      onSearch(trimmed.toLowerCase().replace(/\s+/g, '-'), lang)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl mx-auto">
      <div className="relative flex items-center">
        <input
          type="text"
          value={value}
          onChange={e => setValue(e.target.value)}
          placeholder={placeholder || 'Ex: javascript, react, angular, typescript...'}
          className="w-full px-5 py-4 pr-14 bg-gray-900/60 border border-gray-700/50 rounded-xl
                     text-gray-100 placeholder-gray-500 font-mono text-sm
                     focus:outline-none focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20
                     transition-all duration-200"
          disabled={isLoading}
        />
        <button
          type="submit"
          disabled={!value.trim() || isLoading}
          className="absolute right-2 p-2.5 rounded-lg bg-emerald-500/10 text-emerald-400
                     hover:bg-emerald-500/20 disabled:opacity-30 disabled:cursor-not-allowed
                     transition-all duration-200"
        >
          {isLoading ? (
            <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          )}
        </button>
      </div>
      <div className="flex justify-center mt-3">
        <select
          value={lang}
          onChange={e => setLang(e.target.value as LanguageCode)}
          className="bg-gray-900/40 border border-gray-700/40 rounded-lg px-3 py-1.5
                     text-gray-400 text-xs font-mono
                     focus:outline-none focus:border-emerald-500/40
                     cursor-pointer appearance-none
                     transition-colors duration-200"
        >
          {LANGUAGES.map(l => (
            <option key={l.code} value={l.code}>
              {l.label}
            </option>
          ))}
        </select>
      </div>
    </form>
  )
}
