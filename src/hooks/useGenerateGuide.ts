import { useState, useCallback, useRef } from 'react'
import { generateGuide } from '../lib/openai'
import { getCachedGuide, cacheGuide } from '../lib/cache'

interface UseGenerateGuideReturn {
  generate: (slug: string, lang?: string, depth?: string, focus?: string) => Promise<string | null>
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

  const generate = useCallback(async (slug: string, lang = 'pt-BR', depth?: string, focus?: string): Promise<string | null> => {
    // Skip cache if custom depth/focus is specified
    if (!depth && !focus) {
      const cached = getCachedGuide(slug, lang)
      if (cached) {
        setContent(cached.content)
        setTitle(cached.title)
        return cached.content
      }
    }

    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setIsLoading(true)
    setError(null)
    setContent(null)

    try {
      const guideContent = await generateGuide({
        slug,
        language: lang,
        depth: depth as 'basic' | 'intermediate' | 'advanced' | undefined,
        focus,
        signal: controller.signal,
        onChunk: (partial) => setContent(partial),
      })
      const formattedTitle = slug.charAt(0).toUpperCase() + slug.slice(1)
      // Only cache default requests (no custom depth/focus)
      if (!depth && !focus) {
        cacheGuide(slug, formattedTitle, guideContent, lang)
      }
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
