/**
 * Busca informações atualizadas sobre uma tecnologia usando APIs públicas
 * que funcionam com CORS diretamente do navegador.
 */

interface WebContext {
  summary: string
  source: string
}

export async function fetchWebContext(tech: string): Promise<WebContext | null> {
  const results: string[] = []

  // 1. Wikipedia (fonte geral confiável, CORS-friendly)
  try {
    const wikiRes = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(tech)}`,
      { signal: AbortSignal.timeout(4000) },
    )
    if (wikiRes.ok) {
      const data = await wikiRes.json()
      if (data.extract) {
        results.push(`Wikipedia: ${data.extract}`)
      }
    }
  } catch {
    // Timeout ou erro de rede — ignora
  }

  // 2. GitHub API (info atualizada sobre repositórios/popularidade)
  try {
    // Busca repositórios relacionados ao tech
    const ghRes = await fetch(
      `https://api.github.com/search/repositories?q=${encodeURIComponent(tech)}&sort=stars&per_page=3`,
      { signal: AbortSignal.timeout(4000) },
    )
    if (ghRes.ok) {
      const data = await ghRes.json()
      if (data.items?.length > 0) {
        const repos = data.items.slice(0, 3).map((r: any) =>
          `- ${r.full_name} — ${r.description || 'sem descrição'} (${r.stargazers_count} stars, linguagem: ${r.language || 'N/A'})`
        )
        results.push(`Repositórios populares no GitHub:\n${repos.join('\n')}`)
      }
    }
  } catch {
    // Timeout ou erro de rede — ignora
  }

  if (results.length === 0) return null

  return {
    summary: results.join('\n\n'),
    source: 'Wikipedia + GitHub',
  }
}
