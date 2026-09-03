/**
 * GET /api/health — status do proxy serverless (Vercel).
 *
 * Não expõe a chave: retorna apenas se ela está configurada.
 */
import type { IncomingMessage, ServerResponse } from 'node:http'

interface VercelRequest extends IncomingMessage {
  body?: unknown
}

// Espelho compacto do roteamento de api/guide.ts e server/index.ts
// (manter sincronizado): indica qual protocolo do Go o modelo atual usa.
const RESPONSES_MODELS = new Set([
  'grok-4.6',
  'gpt-5.6-luna',
  'muse-spark-1.3-contributor',
  'muse-spark-1.2-contributor',
])

const MESSAGES_MODELS = new Set([
  'minimax-m3',
  'minimax-m2.7',
  'minimax-m2.5',
  'qwen3.8-max',
  'qwen3.8-flash',
  'qwen3.7-max',
  'qwen3.7-plus',
  'qwen3.6-plus',
])

function protocolForModel(model: string): string {
  if (RESPONSES_MODELS.has(model)) return 'responses'
  if (MESSAGES_MODELS.has(model)) return 'messages'
  return 'chat'
}

function resolveProtocol(model: string): string {
  const forced = (process.env.LLM_PROTOCOL || '').trim().toLowerCase()
  if (forced === 'chat' || forced === 'messages' || forced === 'responses') return forced
  return protocolForModel(model)
}

function corsHeaders(): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  }
}

export default function handler(req: VercelRequest, res: ServerResponse): void {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, corsHeaders())
    res.end()
    return
  }
  if (req.method !== 'GET') {
    res.writeHead(405, { 'Content-Type': 'application/json; charset=utf-8', ...corsHeaders() })
    res.end(JSON.stringify({ error: 'Método não permitido' }))
    return
  }
  res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', ...corsHeaders() })
  res.end(
    JSON.stringify({
      ok: true,
      model: process.env.LLM_MODEL || 'mimo-v2.5',
      baseURL: process.env.OPENAI_BASE_URL || 'https://opencode.ai/zen/go/v1',
      protocol: resolveProtocol(process.env.LLM_MODEL || 'mimo-v2.5'),
      keyConfigured: Boolean(process.env.OPENAI_API_KEY),
    }),
  )
}
