/**
 * Fastdoc API server — proxy seguro para o provedor LLM.
 *
 * A API key NUNCA sai deste processo: ela é lida de variáveis de ambiente
 * server-side (OPENAI_API_KEY, sem prefixo VITE_) e o browser fala apenas
 * com este servidor via POST /api/guide. Em produção o mesmo processo
 * serve o frontend compilado (dist/) + a API na mesma porta.
 *
 * Rode com: bun server/index.ts  (ou: tsx server/index.ts)
 */
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import 'dotenv/config'
import OpenAI from 'openai'
import type { Stream } from 'openai/streaming'

// ── Config (somente server-side) ─────────────────────────────────────────────
const PORT = Number(process.env.PORT) || 3001
const API_KEY = process.env.OPENAI_API_KEY
const BASE_URL = process.env.OPENAI_BASE_URL || 'https://opencode.ai/zen/go/v1'
const MODEL = process.env.LLM_MODEL || 'mimo-v2.5'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const DIST_DIR = path.resolve(HERE, '../dist')

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
}

function corsHeaders(): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  }
}

function sendJson(res: http.ServerResponse, status: number, data: unknown): void {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', ...corsHeaders() })
  res.end(JSON.stringify(data))
}

// ── Contexto web (Wikipedia + GitHub, com timeout curto) ─────────────────────
interface WebContext {
  summary: string
  source: string
}

async function fetchWebContext(tech: string): Promise<WebContext | null> {
  const results: string[] = []

  try {
    const wikiRes = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(tech)}`,
      { signal: AbortSignal.timeout(4000) },
    )
    if (wikiRes.ok) {
      const data = (await wikiRes.json()) as { extract?: string }
      if (data.extract) results.push(`Wikipedia: ${data.extract}`)
    }
  } catch {
    // Timeout ou erro de rede — ignora
  }

  try {
    const ghRes = await fetch(
      `https://api.github.com/search/repositories?q=${encodeURIComponent(tech)}&sort=stars&per_page=3`,
      { signal: AbortSignal.timeout(4000) },
    )
    if (ghRes.ok) {
      const data = (await ghRes.json()) as {
        items?: Array<{ full_name: string; description: string | null; stargazers_count: number; language: string | null }>
      }
      if (data.items?.length) {
        const repos = data.items.slice(0, 3).map(
          r => `- ${r.full_name} — ${r.description || 'sem descrição'} (${r.stargazers_count} stars, linguagem: ${r.language || 'N/A'})`,
        )
        results.push(`Repositórios populares no GitHub:\n${repos.join('\n')}`)
      }
    }
  } catch {
    // Timeout ou erro de rede — ignora
  }

  if (results.length === 0) return null
  return { summary: results.join('\n\n'), source: 'Wikipedia + GitHub' }
}

// ── Prompt (mesmo contrato do frontend anterior) ─────────────────────────────
function buildSystemPrompt(depth?: string, focus?: string): string {
  const depthMap: Record<string, string> = {
    basic: 'Foco em conceitos fundamentais, sintaxe essencial e exemplos simples. Menos tópicos, mais explicações detalhadas.',
    intermediate: 'Cobre fundamentos, uso no dia-a-dia, padrões comuns e boas práticas. Equilíbrio entre profundidade e amplitude.',
    advanced: 'MUITO DETALHADO. Cobrir ABSOLUTAMENTE TUDO: fundamentos, intermediário, avançado, patterns, ecossistema, boas práticas, edge cases, performance, segurança.',
  }

  const focusMap: Record<string, string> = {
    performance: 'Dê ênfase especial a performance: Big O, otimizações, profiling, benchmarks, dicas de performance.',
    security: 'Dê ênfase especial a segurança: vulnerabilidades comuns, sanitização, autenticação, autorização, boas práticas de segurança.',
    testing: 'Dê ênfase especial a testes: unitários, integração, mocks, TDD, ferramentas de teste, cobertura.',
    mobile: 'Dê ênfase especial a mobile: responsive design, touch events, performance mobile, PWA, adaptações para dispositivos móveis.',
  }

  const depthLevel = depthMap[depth || 'intermediate'] || depthMap.intermediate
  const focusInstructions = focus
    ? focus.split(',').map(f => focusMap[f.trim()]).filter(Boolean).join('\n')
    : ''
  return `You are a patient programming teacher. Generate programming guides in a commented code style for ABSOLUTE BEGINNERS who know nothing about programming.

## DEPTH CONFIGURATION
${depthLevel}

${focusInstructions ? `## FOCUS AREAS\n${focusInstructions}` : ''}

## AUDIENCE
Assume someone who has NEVER programmed before — but an adult, not a child.
- Use clear, plain language. No unexplained jargon: every technical term gets a short, direct definition the first time it appears.
- NO childish analogies (no toys, boxes, recipes, fairy tales, games). Explain concepts directly through concrete code behavior: what it does, WHY it exists, and what happens without it.
- Comment EVERY line or block. Never skip a step assuming "it's obvious" — nothing is obvious to a beginner.
- Be encouraging but professional. Restate key ideas briefly when they matter.

## CRITICAL: Output requirements
- Be THOROUGH: cover the full spectrum below like a complete first course.
- Produce rich, detailed guides. Do NOT summarize. Do NOT stop early.
- Every section below must have substantial code with line-by-line explanations.
- If the output feels short or rushed, you are doing it wrong. Keep teaching.

## RULES
- Output MUST be valid markdown
- Code blocks MUST use the correct language identifier (e.g. \`\`\`typescript for Angular, \`\`\`python for Python)
- EVERY explanation MUST be written as a SIMPLE COMMENT inside a code block, in plain everyday language
- Start with a friendly 2-3 sentence introduction OUTSIDE code, welcoming the beginner
- Cover the FULL spectrum: fundamentals → intermediate → advanced → ecosystem
- **CRITICAL: Each section MUST be its OWN separate fenced code block.** Do NOT put multiple sections inside the same code block.
- Each section header format: \`///// N. Section Name /////\`
- NEVER skip a topic just because it's "complex" — explain it concisely via comments
- Include real-world patterns and common pitfalls, each explained simply with examples
- **CADA explicação deve vir acompanhada de um exemplo simples e didático.** Nunca conceito sem código. Explique para quem não sabe nada: palavras simples e diretas, sem analogias infantis, mostrando o conceito e depois um exemplo passo a passo comentado linha por linha.
- End with a "Further Reading" section outside code with 3-5 curated links
- Generate ONLY the guide content, no preamble, no postscript

## REQUIRED STRUCTURE (adapt the language identifier to the technology)

\`\`\`typescript
///// 1. Introduction & Setup /////
(how to install/import/start using it — include working setup examples)
\`\`\`

\`\`\`typescript
///// 2. Syntax & Fundamentals /////
(variables, types, basic constructs — ALL of them, not just a few. Every operator, every keyword.)
\`\`\`

\`\`\`typescript
///// 3. Core Concepts /////
(functions, classes, modules — whatever is central to THIS technology)
\`\`\`

\`\`\`typescript
///// 4. Intermediate Features /////
(error handling, async patterns, generics, inheritance, etc.)
\`\`\`

\`\`\`typescript
///// 5. Design Patterns & Architecture /////
(most common design patterns for this tech — factory, singleton, observer, composition, etc. Real idiomatic examples with code.)
\`\`\`

\`\`\`typescript
///// 6. Advanced Techniques /////
(metaprogramming, performance patterns, internals, composition, etc.)
\`\`\`

\`\`\`typescript
///// 7. Ecosystem & Tooling /////
(most popular libraries, package managers, testing, build tools, LSP, etc.)
\`\`\`

\`\`\`typescript
///// 8. Best Practices & Pitfalls /////
(code organization, naming conventions, security, performance tips, common mistakes and how to avoid them)
\`\`\`

## DEPTH REQUIREMENTS
- Every major feature MUST appear with a fully commented code example
- Comments explain WHAT each line does, WHY it exists, and what happens without it — always in simple words
- Include several easy, step-by-step examples per major section
- Introduce each concept with a one-line plain definition before showing the code
- Include common beginner mistakes and how to avoid them, explained gently

## QUALITY MARKERS
- A complete beginner finishes the guide and can write real code alone
- No word is too technical without a simple explanation next to it
- Code examples must be syntactically valid and easy to follow`
}

const LANGUAGE_MAP: Record<string, string> = {
  'pt-BR': 'Português (Brasil)',
  en: 'English',
  es: 'Español',
  fr: 'Français',
  de: 'Deutsch',
  ja: '日本語',
  'zh-CN': '中文',
}

// ── Protocolos do Go (https://opencode.ai/docs/pt-br/go/#endpoints) ──────────
// O proxy roteia sozinho pelo ID do modelo; o frontend não muda (tudo sai
// como texto puro). Modelos fora das listas abaixo usam /chat/completions.
type LlmProtocol = 'chat' | 'messages' | 'responses'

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

export function protocolForModel(model: string): LlmProtocol {
  if (RESPONSES_MODELS.has(model)) return 'responses'
  if (MESSAGES_MODELS.has(model)) return 'messages'
  return 'chat'
}

// Override manual: permite usar qualquer provedor em qualquer protocolo.
// Ex.: LLM_PROTOCOL=messages com OPENAI_BASE_URL=https://api.anthropic.com/v1.
// Valor inválido ou ausente = detecção automática pelo modelo.
export function resolveProtocol(model: string): LlmProtocol {
  const forced = (process.env.LLM_PROTOCOL || '').trim().toLowerCase()
  if (forced === 'chat' || forced === 'messages' || forced === 'responses') return forced
  return protocolForModel(model)
}

function writeStreamHeaders(res: http.ServerResponse): void {
  res.writeHead(200, {
    'Content-Type': 'text/plain; charset=utf-8',
    'Cache-Control': 'no-cache',
    ...corsHeaders(),
  })
}

function sanitizeUpstreamError(raw: string): string {
  const text = raw.length > 500 ? raw.slice(0, 500) + '…' : raw
  if (/<(!DOCTYPE|html)[\s>]/i.test(text)) {
    return 'endpoint retornou página 404 — verifique OPENAI_BASE_URL e LLM_MODEL (GET /api/health mostra os valores em uso)'
  }
  if (/\b429\b/.test(text) || /rate limit/i.test(text)) {
    return 'limite de uso do provedor excedido (429) após 3 tentativas — aguarde e tente de novo, ou verifique cota/créditos no painel do provedor'
  }
  return text
}

function getRetryAfterMs(err: unknown): number | null {
  if (typeof err !== 'object' || err === null) return null
  const headers = (err as { headers?: unknown }).headers
  if (typeof headers !== 'object' || headers === null) return null
  const get = (name: string): string | null => {
    if (typeof (headers as { get?: unknown }).get === 'function') {
      const v = (headers as unknown as Headers).get(name)
      return typeof v === 'string' ? v : null
    }
    const rec = headers as Record<string, unknown>
    const v = rec[name] ?? rec[name.toLowerCase()]
    return typeof v === 'string' ? v : null
  }
  const ms = get('retry-after-ms')
  if (ms !== null) {
    const n = Number(ms)
    if (Number.isFinite(n) && n >= 0) return n
  }
  const seconds = get('retry-after') ?? get('x-retry-after')
  if (seconds !== null) {
    const n = Number(seconds)
    if (Number.isFinite(n) && n >= 0) return n * 1000
  }
  return null
}

function sleep(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException('Aborted', 'AbortError'))
      return
    }
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', onAbort)
      resolve()
    }, ms)
    const onAbort = (): void => {
      clearTimeout(timer)
      reject(new DOMException('Aborted', 'AbortError'))
    }
    signal.addEventListener('abort', onAbort, { once: true })
  })
}

// Re tenta 429/5xx antes do streaming começar (headers ainda não enviados,
// então é seguro repetir). Respeita Retry-After do provedor quando presente.
async function withUpstreamRetry<T>(fn: () => Promise<T>, signal: AbortSignal): Promise<T> {
  const maxAttempts = 3
  for (let attempt = 1; ; attempt++) {
    try {
      return await fn()
    } catch (err) {
      if (signal.aborted) throw err
      const status =
        typeof err === 'object' && err !== null
          ? (err as { status?: unknown }).status
          : null
      const retryable = status === 429 || (typeof status === 'number' && status >= 500)
      if (!retryable || attempt >= maxAttempts) throw err
      const waitMs = Math.min(getRetryAfterMs(err) ?? attempt * 2000, 20000)
      console.error(
        `Upstream ${String(status)} (tentativa ${attempt}/${maxAttempts}). Nova tentativa em ${Math.round(waitMs / 1000)}s…`,
      )
      await sleep(waitMs, signal)
    }
  }
}

async function createCompletionWithRetry(
  client: OpenAI,
  params: OpenAI.Chat.Completions.ChatCompletionCreateParamsStreaming,
  signal: AbortSignal,
): Promise<Stream<OpenAI.Chat.Completions.ChatCompletionChunk>> {
  return withUpstreamRetry(() => client.chat.completions.create(params, { signal }), signal)
}

function attachStatus(status: number, bodyText: string, headers: Headers): Error & { status: number } {
  const err = new Error(`Upstream HTTP ${status}: ${sanitizeUpstreamError(bodyText)}`) as Error & {
    status: number
    headers?: unknown
  }
  err.status = status
  err.headers = headers
  return err
}

function processSSELine(line: string, onText: (text: string) => void): void {
  const trimmed = line.trim()
  if (!trimmed.startsWith('data:')) return
  const payload = trimmed.slice(5).trim()
  if (!payload || payload === '[DONE]') return
  try {
    const evt = JSON.parse(payload) as { type?: string; delta?: { text?: string } }
    if (evt.type === 'content_block_delta' && evt.delta && typeof evt.delta.text === 'string' && evt.delta.text) {
      onText(evt.delta.text)
    }
  } catch {
    // Linha parcial ou evento sem texto — ignora
  }
}

async function pipeAnthropicSSE(
  body: ReadableStream<Uint8Array>,
  onText: (text: string) => void,
  signal: AbortSignal,
): Promise<void> {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  for (;;) {
    if (signal.aborted) {
      await reader.cancel().catch(() => undefined)
      throw new DOMException('Aborted', 'AbortError')
    }
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    buffer = lines.pop() ?? ''
    for (const line of lines) processSSELine(line, onText)
  }
  buffer += decoder.decode()
  for (const line of buffer.split('\n')) processSSELine(line, onText)
}

// Protocolo /messages (Anthropic) — MiniMax, Qwen. Mantém o mesmo contrato
// do proxy: texto puro no onText, headers enviados só após conectar.
async function streamAnthropicMessages(args: {
  apiKey: string
  baseURL: string
  model: string
  system: string
  user: string
  signal: AbortSignal
  onReady: () => void
  onText: (text: string) => void
}): Promise<void> {
  const res = await withUpstreamRetry(async () => {
    const r = await fetch(`${args.baseURL}/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': args.apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: args.model,
        max_tokens: 16384,
        temperature: 0.3,
        system: args.system,
        messages: [{ role: 'user', content: args.user }],
        stream: true,
      }),
      signal: args.signal,
    })
    if (!r.ok) {
      const bodyText = await r.text().catch(() => '')
      throw attachStatus(r.status, bodyText || `HTTP ${r.status}`, r.headers)
    }
    return r
  }, args.signal)
  if (!res.body) throw new Error('Streaming não suportado pelo provedor')
  args.onReady()
  await pipeAnthropicSSE(res.body, args.onText, args.signal)
}

// ── POST /api/guide ──────────────────────────────────────────────────────────
function readJsonBody(req: http.IncomingMessage): Promise<Record<string, unknown> | null> {
  return new Promise(resolve => {
    let size = 0
    let done = false
    const chunks: Buffer[] = []
    req.on('data', (chunk: Buffer) => {
      if (done) return
      size += chunk.length
      if (size > 1024 * 1024) {
        done = true
        resolve(null)
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      if (done) return
      done = true
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')) as Record<string, unknown>)
      } catch {
        resolve(null)
      }
    })
    req.on('error', () => {
      if (done) return
      done = true
      resolve(null)
    })
  })
}

async function handleGuide(req: http.IncomingMessage, res: http.ServerResponse): Promise<void> {
  if (!API_KEY) {
    sendJson(res, 500, { error: 'OPENAI_API_KEY não definida no ambiente do servidor (.env)' })
    return
  }

  const body = await readJsonBody(req)
  if (!body) {
    sendJson(res, 400, { error: 'Corpo JSON inválido' })
    return
  }

  const slug = typeof body.slug === 'string' ? body.slug.trim() : ''
  const language = typeof body.language === 'string' ? body.language : 'pt-BR'
  const depth = typeof body.depth === 'string' ? body.depth : 'intermediate'
  const focus = typeof body.focus === 'string' ? body.focus : ''
  if (!slug) {
    sendJson(res, 400, { error: 'Campo "slug" é obrigatório' })
    return
  }

  // Aborta a chamada ao LLM se o browser desconectar no meio do streaming
  const upstream = new AbortController()
  req.on('close', () => {
    if (!res.writableEnded) upstream.abort()
  })

  const langName = LANGUAGE_MAP[language] || 'English'
  const webContext = await fetchWebContext(slug).catch(() => null)
  const systemPrompt = buildSystemPrompt(depth, focus)
  const contextBlock = webContext
    ? `\n\n## CURRENT CONTEXT (fetched from the web)\nThis is real-time information about "${slug}" fetched from ${webContext.source}. Use it to make the guide accurate and up-to-date:\n${webContext.summary}`
    : ''

  const userPrompt = `Generate a comprehensive, deep style guide for "${slug}". Follow the required structure with all sections. Write ALL content (comments, explanations, section headers, introduction) in ${langName}. Use the correct code language identifier for "${slug}". Explain everything step by step for someone who knows nothing: simple direct words, no childish analogies, comment every line. Cover every major feature — do not stop at the basics. REMEMBER: each section is its own separate code block.`
  const protocol = resolveProtocol(MODEL)

  try {
    const client = new OpenAI({ apiKey: API_KEY, baseURL: BASE_URL })

    if (protocol === 'chat') {
      const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
        { role: 'system', content: systemPrompt + contextBlock },
        { role: 'user', content: userPrompt },
      ]
      const stream = await createCompletionWithRetry(
        client,
        { model: MODEL, messages, temperature: 0.3, max_tokens: 16384, stream: true },
        upstream.signal,
      )
      writeStreamHeaders(res)
      for await (const chunk of stream) {
        const delta = chunk.choices[0]?.delta?.content || ''
        if (delta) res.write(delta)
      }
    } else if (protocol === 'messages') {
      await streamAnthropicMessages({
        apiKey: API_KEY,
        baseURL: BASE_URL,
        model: MODEL,
        system: systemPrompt + contextBlock,
        user: userPrompt,
        signal: upstream.signal,
        onReady: () => writeStreamHeaders(res),
        onText: (text) => res.write(text),
      })
    } else {
      const stream = await withUpstreamRetry(
        () =>
          client.responses.create(
            {
              model: MODEL,
              instructions: systemPrompt + contextBlock,
              input: userPrompt,
              max_output_tokens: 16384,
              stream: true,
            },
            { signal: upstream.signal },
          ),
        upstream.signal,
      )
      writeStreamHeaders(res)
      for await (const event of stream) {
        if (event.type === 'response.output_text.delta') res.write(event.delta)
      }
    }
    res.end()
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      try {
        res.end()
      } catch {
        // cliente já desconectou — nada a fazer
      }
      return
    }
    console.error('Upstream LLM error:', err instanceof Error ? err.message : err)
    console.error(`Upstream request: POST ${BASE_URL}/chat/completions model=${MODEL}`)
    const message = sanitizeUpstreamError(err instanceof Error ? err.message : 'Falha ao gerar guia')
    if (!res.headersSent) {
      sendJson(res, 502, { error: `Provedor LLM falhou: ${message}` })
    } else {
      res.end()
    }
  }
}

// ── Estáticos do frontend (produção) + fallback SPA ──────────────────────────
function serveStatic(req: http.IncomingMessage, res: http.ServerResponse, pathname: string): void {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    sendJson(res, 405, { error: 'Método não permitido' })
    return
  }
  if (!fs.existsSync(DIST_DIR)) {
    sendJson(res, 404, { error: 'Frontend não compilado (dist/ ausente). Rode o build.' })
    return
  }

  let file: string
  try {
    const rel = decodeURIComponent(pathname).replace(/^\/+/, '')
    file = path.normalize(path.join(DIST_DIR, rel))
    if (!file.startsWith(DIST_DIR)) {
      sendJson(res, 403, { error: 'Acesso negado' })
      return
    }
    const stat = fs.statSync(file)
    if (stat.isDirectory()) file = path.join(file, 'index.html')
  } catch {
    file = ''
  }

  // SPA: qualquer rota que não seja asset físico cai no index.html
  if (!file || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    if (pathname.startsWith('/assets/')) {
      sendJson(res, 404, { error: 'Asset não encontrado' })
      return
    }
    file = path.join(DIST_DIR, 'index.html')
  }
  if (!fs.existsSync(file)) {
    sendJson(res, 404, { error: 'index.html não encontrado' })
    return
  }

  const ext = path.extname(file).toLowerCase()
  const isHtml = ext === '.html' || file.endsWith('index.html')
  res.writeHead(200, {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Cache-Control': isHtml ? 'no-cache' : 'public, max-age=31536000, immutable',
  })
  if (req.method === 'HEAD') {
    res.end()
    return
  }
  fs.createReadStream(file).pipe(res)
}

// ── Router ───────────────────────────────────────────────────────────────────
const server = http.createServer((req, res) => {
  try {
    const url = new URL(req.url || '/', 'http://localhost')
    if (url.pathname.startsWith('/api/')) {
      if (req.method === 'OPTIONS') {
        res.writeHead(204, corsHeaders())
        res.end()
        return
      }
      if (url.pathname === '/api/health' && req.method === 'GET') {
        sendJson(res, 200, { ok: true, model: MODEL, baseURL: BASE_URL, protocol: resolveProtocol(MODEL), keyConfigured: Boolean(API_KEY) })
        return
      }
      if (url.pathname === '/api/guide' && req.method === 'POST') {
        void handleGuide(req, res)
        return
      }
      sendJson(res, 404, { error: 'Rota da API não encontrada' })
      return
    }
    serveStatic(req, res, url.pathname)
  } catch (err) {
    console.error(err)
    if (!res.headersSent) sendJson(res, 500, { error: 'Erro interno no servidor' })
    else res.end()
  }
})

server.listen(PORT, () => {
  console.log(`Fastdoc server ouvindo em http://localhost:${PORT} (model=${MODEL})`)
})
