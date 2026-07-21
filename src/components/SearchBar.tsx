import { useState, type FormEvent } from 'react'
import { Search, Loader2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { LANGUAGES, type LanguageCode } from '@/lib/languages'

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
      <div className="flex justify-center mt-3">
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
      </div>
    </form>
  )
}
