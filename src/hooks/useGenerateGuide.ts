import { useState, useCallback, useRef } from 'react'
import { generateGuide } from '../lib/openrouter'
import { getCachedGuide, cacheGuide } from '../lib/cache'

interface UseGenerateGuideReturn {
  generate: (slug: string, lang?: string) => Promise<string | null>
  content: string | null
  title: string
  isLoading: boolean
  error: string | null
  abort: () => void
}

export function useGenerateGuide(): UseGenerateGuideReturn {
  const [content, setContent] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  const generate = useCallback(async (slug: string, lang = 'pt-BR'): Promise<string | null> => {
    const cacheKey = `${slug}:${lang}`
    const cached = getCachedGuide(cacheKey)
    if (cached) {
      setContent(cached.content)
      setTitle(cached.title)
      return cached.content
    }

    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setIsLoading(true)
    setError(null)

    try {
      const guideContent = await generateGuide({ slug, language: lang, signal: controller.signal })
      const formattedTitle = slug.charAt(0).toUpperCase() + slug.slice(1)
      cacheGuide(cacheKey, formattedTitle, guideContent)
      setContent(guideContent)
      setTitle(formattedTitle)
      return guideContent
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return null
      const message = err instanceof Error ? err.message : 'Erro ao gerar guia'
      setError(message)
      return null
    } finally {
      setIsLoading(false)
    }
  }, [])

  const abort = useCallback(() => {
    abortRef.current?.abort()
  }, [])

  return { generate, content, title, isLoading, error, abort }
}
