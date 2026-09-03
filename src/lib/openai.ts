/**
 * Cliente de geração de guias — fala apenas com o proxy do Fastdoc (/api/guide).
 *
 * Nenhuma API key existe neste bundle: a key do provedor LLM fica somente
 * no servidor (variável OPENAI_API_KEY, sem prefixo VITE_).
 */

export interface GenerateOptions {
  slug: string
  language: string
  depth?: 'basic' | 'intermediate' | 'advanced'
  focus?: string
  signal?: AbortSignal
  onChunk?: (text: string) => void
}

export async function generateGuide({ slug, language, depth, focus, signal, onChunk }: GenerateOptions): Promise<string> {
  const response = await fetch('/api/guide', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slug, language, depth, focus }),
    signal,
  })

  if (!response.ok) {
    let message = `Erro ${response.status} ao gerar guia`
    try {
      const data = (await response.json()) as { error?: string }
      if (data.error) message = data.error
    } catch {
      // mantém a mensagem padrão
    }
    throw new Error(message)
  }

  if (!response.body) throw new Error('Streaming não suportado pelo navegador')

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let fullContent = ''
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    fullContent += decoder.decode(value, { stream: true })
    onChunk?.(fullContent)
  }
  fullContent += decoder.decode()
  onChunk?.(fullContent)
  return fullContent
}
