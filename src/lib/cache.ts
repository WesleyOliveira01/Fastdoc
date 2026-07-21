const CACHE_KEY = 'fastdoc:guides'

export interface CachedGuide {
  slug: string
  lang: string
  title: string
  content: string
  timestamp: number
}

export function getCachedGuide(slug: string, lang: string): CachedGuide | null {
  const guides = getAllCachedGuides()
  return guides.find(g => g.slug === slug && g.lang === lang) ?? null
}

export function getAllCachedGuides(): CachedGuide[] {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) || '[]')
  } catch {
    return []
  }
}

export function cacheGuide(slug: string, title: string, content: string, lang: string): void {
  const guides = getAllCachedGuides().filter(g => !(g.slug === slug && g.lang === lang))
  guides.unshift({ slug, lang, title, content, timestamp: Date.now() })
  localStorage.setItem(CACHE_KEY, JSON.stringify(guides))
}

export function removeCachedGuide(slug: string, lang: string): void {
  const guides = getAllCachedGuides().filter(g => !(g.slug === slug && g.lang === lang))
  localStorage.setItem(CACHE_KEY, JSON.stringify(guides))
}
