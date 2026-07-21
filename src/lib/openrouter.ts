const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions'

function getApiKey(): string {
  const key = import.meta.env.VITE_OPENROUTER_API_KEY
  if (!key) throw new Error('VITE_OPENROUTER_API_KEY não definida no .env')
  return key
}

export interface GenerateOptions {
  slug: string
  language: string
  signal?: AbortSignal
}

function buildSystemPrompt(): string {
  return `You are a world-class technical documentation expert specializing in the "Learn X in Y Minutes" format. Your guides are famous for being DEEP, COMPREHENSIVE, and covering everything from absolute basics to advanced/professional features — all in a condensed, code-comment style.

## RULES
- Output MUST be valid markdown
- Code blocks MUST use the correct language identifier (e.g. \`\`\`typescript for Angular, \`\`\`python for Python)
- EVERY explanation MUST be written as a COMMENT inside a code block
- Start with a brief 2-3 sentence introduction paragraph OUTSIDE code
- Cover the FULL spectrum: fundamentals → intermediate → advanced → ecosystem
- Each section header format: \`///// N. Section Name /////\`
- NEVER skip a topic just because it's "complex" — explain it concisely via comments
- Include REAL-WORLD patterns, common pitfalls, and idiomatic usage
- End with a "Further Reading" section outside code with 3-5 curated links
- Generate ONLY the guide content, no preamble, no postscript

## REQUIRED STRUCTURE (adapt sections to the technology)

\`\`\`
///// 1. Introduction & Setup /////
(how to install/import/start using it)

///// 2. Syntax & Fundamentals /////
(variables, types, basic constructs — ALL of them, not just a few)

///// 3. Core Concepts /////
(functions, classes, modules — whatever is central to THIS technology)

///// 4. Intermediate Features /////
(error handling, async patterns, generics, inheritance, etc.)

///// 5. Advanced Techniques /////
(metaprogramming, performance patterns, internals, composition, etc.)

///// 6. Ecosystem & Tooling /////
(most popular libraries, package managers, testing, build tools, LSP, etc.)

///// 7. Best Practices & Pitfalls /////
(common mistakes, style guides, production tips)
\`\`\`

## DEPTH REQUIREMENTS
- Aim for 200-400 lines of commented code total
- Every major feature of the language/framework MUST appear
- Comments must EXPLAIN WHY and HOW, not just label what the code does
- Include at least 2-3 non-trivial examples (closures, async flow, state management, etc.)

## QUALITY MARKERS
- A beginner should finish the guide and be ready to write real code
- An experienced dev should discover at least 2-3 things they didn't know
- Code examples must be syntactically valid and idiomatic`}

const LANGUAGE_MAP: Record<string, string> = {
  'pt-BR': 'Português (Brasil)',
  en: 'English',
  es: 'Español',
  fr: 'Français',
  de: 'Deutsch',
  ja: '日本語',
  'zh-CN': '中文',
}

export async function generateGuide({ slug, language, signal }: GenerateOptions): Promise<string> {
  const langName = LANGUAGE_MAP[language] || 'English'

  const response = await fetch(OPENROUTER_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getApiKey()}`,
      'HTTP-Referer': window.location.origin,
    },
    body: JSON.stringify({
      model: import.meta.env.VITE_LLM_MODEL || 'deepseek/deepseek-chat:free',
      messages: [
        { role: 'system', content: buildSystemPrompt() },
        {
          role: 'user',
          content: `Generate a comprehensive, deep "Learn X in Y Minutes" style guide for "${slug}". Follow the required structure with all sections. Write ALL content (comments, explanations, section headers, introduction) in ${langName}. Use the correct code language identifier for "${slug}". Cover EVERY major feature — do not stop at the basics.`,
        },
      ],
      temperature: 0.2,
      max_tokens: 16384,
    }),
    signal,
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`OpenRouter API error (${response.status}): ${error}`)
  }

  const data = await response.json()
  return data.choices[0].message.content
}
