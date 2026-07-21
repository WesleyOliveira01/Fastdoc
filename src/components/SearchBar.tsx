import { useState, type FormEvent } from 'react'
import { Search, Loader2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { LANGUAGES, type LanguageCode } from '@/lib/languages'

interface SearchBarProps {
  onSearch: (query: string, lang: LanguageCode, depth?: string, focus?: string) => void
  isLoading?: boolean
  placeholder?: string
  showConfig?: boolean
}

const DEPTH_OPTIONS = [
  { value: 'basic', label: 'Básico' },
  { value: 'intermediate', label: 'Intermediário' },
  { value: 'advanced', label: 'Avançado' },
]

const FOCUS_OPTIONS = [
  { value: 'performance', label: 'Performance' },
  { value: 'security', label: 'Segurança' },
  { value: 'testing', label: 'Testes' },
  { value: 'mobile', label: 'Mobile' },
]

export function SearchBar({ onSearch, isLoading, placeholder, showConfig = true }: SearchBarProps) {
  const [value, setValue] = useState('')
  const [lang, setLang] = useState<LanguageCode>('pt-BR')
  const [depth, setDepth] = useState('intermediate')
  const [focus, setFocus] = useState<string[]>([])

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = value.trim()
    if (trimmed && !isLoading) {
      onSearch(trimmed.toLowerCase().replace(/\s+/g, '-'), lang, depth, focus.join(','))
    }
  }

  const toggleFocus = (f: string) => {
    setFocus(prev => prev.includes(f) ? prev.filter(x => x !== f) : [...prev, f])
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl mx-auto">
      <div className="relative flex items-center">
        <Input
          type="text"
          value={value}
          onChange={e => setValue(e.target.value)}
          placeholder={placeholder || 'Ex: javascript, react, angular, typescript...'}
          className="w-full h-12 pl-5 pr-14 text-base"
          disabled={isLoading}
        />
        <button
          type="submit"
          disabled={!value.trim() || isLoading}
          className="absolute right-1.5 p-2.5 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-200"
        >
          {isLoading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Search className="w-5 h-5" />
          )}
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 mt-3">
        <Select value={lang} onValueChange={(v) => setLang(v as LanguageCode)}>
          <SelectTrigger className="h-7 text-xs text-muted-foreground">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {LANGUAGES.map(l => (
              <SelectItem key={l.code} value={l.code} className="text-xs">
                {l.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {showConfig && (
          <>
            <Select value={depth} onValueChange={(v) => v && setDepth(v)}>
              <SelectTrigger className="h-7 text-xs text-muted-foreground">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DEPTH_OPTIONS.map(d => (
                  <SelectItem key={d.value} value={d.value} className="text-xs">
                    {d.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="flex items-center gap-1.5">
              {FOCUS_OPTIONS.map(f => (
                <button
                  key={f.value}
                  type="button"
                  onClick={() => toggleFocus(f.value)}
                  className={`px-2 py-1 rounded-md text-[10px] font-mono border transition-all duration-200 ${
                    focus.includes(f.value)
                      ? 'bg-primary/15 text-primary border-primary/30'
                      : 'text-muted-foreground/50 border-border/30 hover:text-foreground hover:border-border/60'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </form>
  )
}
