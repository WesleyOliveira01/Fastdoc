import OpenAI from 'openai'
import { fetchWebContext } from './webSearch'

function createClient(): OpenAI {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY
  if (!apiKey) throw new Error('VITE_OPENAI_API_KEY não definida no .env')

  const baseURL = import.meta.env.VITE_OPENAI_BASE_URL || undefined

  return new OpenAI({
    apiKey,
    baseURL,
    dangerouslyAllowBrowser: true,
  })
}

export interface GenerateOptions {
  slug: string
  language: string
  depth?: 'basic' | 'intermediate' | 'advanced'
  focus?: string
  signal?: AbortSignal
  onChunk?: (text: string) => void
}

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
  return `You are a world-class technical documentation expert. Generate deep, comprehensive programming guides covering absolute basics to advanced features in a condensed code-comment style. Every concept must be explained through commented code examples.

## DEPTH CONFIGURATION
${depthLevel}

${focusInstructions ? `## FOCUS AREAS\n${focusInstructions}` : ''}

## CRITICAL: Output requirements
- Produce AT LEAST 600-1200 lines of commented code. More for large languages (Python, TypeScript, Rust, Java).
- Do NOT summarize. Do NOT stop early. Every section below must have substantial code.
- If the output feels short, you are doing it wrong. Keep going.

## RULES
- Output MUST be valid markdown
- Code blocks MUST use the correct language identifier (e.g. \`\`\`typescript for Angular, \`\`\`python for Python)
- EVERY explanation MUST be written as a COMMENT inside a code block
- Start with a brief 2-3 sentence introduction paragraph OUTSIDE code
- Cover the FULL spectrum: fundamentals → intermediate → advanced → ecosystem
- **CRITICAL: Each section MUST be its OWN separate fenced code block.** Do NOT put multiple sections inside the same code block.
- Each section header format: \`///// N. Section Name /////\`
- NEVER skip a topic just because it's "complex" — explain it concisely via comments
- Include REAL-WORLD patterns, common pitfalls, and idiomatic usage
- **CADA explicação deve vir acompanhada de um exemplo didático.** Nunca conceito sem código. Mostre o conceito, depois um exemplo prático comentado.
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
- Every major feature MUST appear with a commented code example
- Comments must EXPLAIN WHY and HOW, not just label what the code does
- Include at least 3-5 non-trivial examples per major section
- Show MULTIPLE real-world use cases for each concept
- Include edge cases and common mistakes inline

## QUALITY MARKERS
- A beginner should finish the guide and be ready to write real code
- An experienced dev should discover at least 2-3 things they didn't know
- Code examples must be syntactically valid and idiomatic`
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

const MODELS = ['gpt-4o', 'gpt-4o-mini'] as const

export async function generateGuide({ slug, language, depth, focus, signal, onChunk }: GenerateOptions): Promise<string> {
  const langName = LANGUAGE_MAP[language] || 'English'
  const client = createClient()
  const preferredModel = import.meta.env.VITE_LLM_MODEL || 'gpt-4o'
  const customBaseURL = import.meta.env.VITE_OPENAI_BASE_URL

  // Busca contexto atual da web sobre a tecnologia
  const webContext = await fetchWebContext(slug)

  const systemPrompt = buildSystemPrompt(depth, focus)
  const contextBlock = webContext
    ? `\n\n## CURRENT CONTEXT (fetched from the web)\nThis is real-time information about "${slug}" fetched from ${webContext.source}. Use it to make the guide accurate and up-to-date:\n${webContext.summary}`
    : ''

  const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
    { role: 'system', content: systemPrompt + contextBlock },
    {
      role: 'user',
      content: `Generate a comprehensive, deep style guide for "${slug}". Follow the required structure with all sections. Write ALL content (comments, explanations, section headers, introduction) in ${langName}. Use the correct code language identifier for "${slug}". Cover EVERY major feature — do not stop at the basics. This guide MUST be at least 600 lines of commented code. REMEMBER: each section is its own separate code block.`,
    },
  ]

  async function tryModel(model: string): Promise<string> {
    const stream = await client.chat.completions.create({
      model,
      messages,
      temperature: 0.3,
      max_tokens: 16384,
      stream: true,
    }, { signal })

    let fullContent = ''
    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content || ''
      if (delta) {
        fullContent += delta
        onChunk?.(fullContent)
      }
    }

    return fullContent
  }

  try {
    return await tryModel(preferredModel)
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err

    // Fallback para outro modelo — só quando usando OpenAI diretamente
    if (!customBaseURL) {
      const fallback = MODELS.find(m => m !== preferredModel)
      if (fallback) {
        return await tryModel(fallback)
      }
    }

    throw err
  }
}
