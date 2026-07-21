const CACHE_KEY = 'fastdoc:guides'

export interface CachedGuide {
  slug: string
  title: string
  content: string
  timestamp: number
}

export function getCachedGuide(slug: string): CachedGuide | null {
  const guides = getAllCachedGuides()
  return guides.find(g => g.slug === slug) ?? null
}

export function getAllCachedGuides(): CachedGuide[] {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) || '[]')
  } catch {
    return []
  }
}

export function cacheGuide(slug: string, title: string, content: string): void {
  const guides = getAllCachedGuides().filter(g => g.slug !== slug)
  guides.unshift({ slug, title, content, timestamp: Date.now() })
  localStorage.setItem(CACHE_KEY, JSON.stringify(guides))
}
