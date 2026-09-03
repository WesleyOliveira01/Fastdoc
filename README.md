<p align="center">
  <img src="public/favicon.svg" width="64" height="64" alt="FastDoc AI">
</p>

<h1 align="center">FastDoc AI</h1>

<p align="center">
  Gerador de guias de programação completos e comentados usando inteligência artificial.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Vite-8.1-646CFF?logo=vite" alt="Vite">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react" alt="React">
  <img src="https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript" alt="TypeScript">
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss" alt="Tailwind CSS">
  <img src="https://img.shields.io/badge/shadcn/ui-latest-000?logo=shadcnui" alt="shadcn/ui">
</p>

---

## Visão Geral

FastDoc AI gera guias de programação comentados sob demanda. Digite o nome de uma linguagem, framework ou tecnologia, e a IA produz um guia completo com exemplos de código, do básico ao avançado, com seções organizadas e explicações didáticas.

## Funcionalidades

- **Geração com IA** — guias completos com código comentado e exemplos práticos
- **8 seções por guia** — Introdução, Sintaxe, Conceitos, Recursos Intermediários, Design Patterns, Técnicas Avançadas, Ecossistema e Boas Práticas
- **Configuração de profundidade** — Básico / Intermediário / Avançado (altera o nível de detalhe do guia)
- **Foco extra** — escolha ênfase em Performance, Segurança, Testes e/ou Mobile
- **Contexto da web** — busca informações atualizadas (Wikipedia + GitHub) antes de gerar o guia
- **7 idiomas** — Português, English, Español, Français, Deutsch, 日本語, 中文
- **Progresso visual** — indicador animado com ícone e mensagem para cada seção sendo gerada
- **Busca textual** — destaque e navegação entre ocorrências no guia
- **Exportar** — download em Markdown ou imprimir como PDF
- **Copiar código** — botão de cópia em cada bloco de código com feedback visual
- **Tema claro/escuro** — alternância com persistência em localStorage
- **Highlight da seção ativa** — TOC destaca a seção visível conforme o scroll
- **Sugestão de tecnologias relacionadas** — cards ao final do guia para gerar guias complementares
- **Cache local** — guias salvos no navegador (localStorage)
- **Histórico** — acesso rápido a todos os guias salvos, com opção de remover
- **Provedor LLM via proxy server-side** — OpenCode Go, OpenAI, OpenRouter, Groq ou qualquer API compatível; a key nunca vai para o bundle do browser
- **Syntax Highlighting** — código com destaque de sintaxe
- **Responsivo** — funciona em desktop e mobile

## Stack

| Camada | Tecnologia |
|--------|-----------|
| Build | [Vite 8](https://vite.dev) |
| UI | [React 19](https://react.dev) + [TypeScript 6](https://www.typescriptlang.org) |
| Estilização | [Tailwind CSS 4](https://tailwindcss.com) + [shadcn/ui](https://ui.shadcn.com) |
| Ícones | [Lucide](https://lucide.dev) |
| IA | Proxy server-side (Bun/Node) para API compatível com OpenAI SDK (OpenCode Go, OpenAI, OpenRouter, Groq, etc.) |
| Roteamento | [React Router](https://reactrouter.com) |
| Markdown | [react-markdown](https://remarkjs.github.io/react-markdown/) + [rehype-highlight](https://github.com/rehypejs/rehype-highlight) |

## Pré-requisitos

- **Node.js** >= 20
- **Bun** >= 1.3 ou **pnpm** >= 11 (npm não é suportado)
- Chave de API de um provedor LLM compatível

## Instalação

```bash
# Clone o repositório
git clone https://github.com/WesleyOliveira01/Fastdoc.git
cd Fastdoc

# Instale as dependências (escolha um)
bun install
# ou
pnpm install
```

## Configuração

Crie um arquivo `.env` na raiz do projeto (copie de `.env.example`). As variáveis **não** usam prefixo `VITE_` de propósito: a chave fica somente no servidor, nunca no JavaScript entregue ao browser.

### Opencode Go (padrão)

```env
OPENAI_API_KEY=sua-chave-do-go-aqui
OPENAI_BASE_URL=https://opencode.ai/zen/go/v1
LLM_MODEL=mimo-v2.5
```

Assine o Go em `https://opencode.ai/auth` e copie a chave. O proxy detecta o protocolo sozinho pelo ID do modelo: `/chat/completions` (`mimo-v2.5`, `glm-5.3-flash`, `kimi-k2.6`, `deepseek-v4-flash`, `hy3`, ...), `/messages` (`qwen3.7-plus`, `minimax-m3`, ...) e `/responses` (`gpt-5.6-luna`, `grok-4.6`, ...). Tabela oficial em `https://opencode.ai/docs/pt-br/go/#endpoints`. O `GET /api/health` mostra o protocolo em uso.

### OpenAI

```env
OPENAI_API_KEY=sk-proj-sua-chave-aqui
OPENAI_BASE_URL=https://api.openai.com/v1
LLM_MODEL=gpt-4o
```
### OpenRouter / Groq / qualquer compatível

```env
OPENAI_API_KEY=sk-or-v1-sua-chave
OPENAI_BASE_URL=https://openrouter.ai/api/v1
LLM_MODEL=anthropic/claude-sonnet-4
```

> O browser nunca recebe a key: o frontend chama `POST /api/guide` e o servidor (`server/`) repassa ao provedor com streaming.

> **Não ficou travado no OpenCode:** IDs fora das listas do Go usam `/chat/completions` (qualquer API compatível com OpenAI). Para forçar um protocolo com outro provedor, defina `LLM_PROTOCOL=chat|messages|responses` (ex: `messages` com `OPENAI_BASE_URL=https://api.anthropic.com/v1`). O `GET /api/health` mostra o protocolo resolvido.

## Uso

```bash
# Um comando só — frontend (http://localhost:5173) + API (http://localhost:3001)
bun run dev:all
```

Ou em dois terminais:

```bash
# Terminal 1 — API + proxy (http://localhost:3001)
bun run dev:server
# ou com Bun direto: bun server/index.ts

# Terminal 2 — frontend (http://localhost:5173)
bun run dev
# ou
pnpm dev
```

Em dev, o Vite repassa `/api/*` para o servidor local (ver `vite.config.ts`).

1. Digite o nome de uma tecnologia (ex: `react`, `rust`, `typescript`)
2. Ajuste profundidade e foco extra (opcional)
3. Selecione o idioma desejado
4. Clique em gerar
5. Durante a geração, acompanhe o progresso por seção
6. Use a busca, copie blocos de código, exporte como MD ou PDF

### Produção local

```bash
bun run build
bun run start   # serve o frontend + a API na porta 3001 (ou $PORT)
```

### Vercel (frontend estático + serverless, sem mudar o deploy)

O mesmo `git push` atende Docker/Node e Vercel: o frontend chama `POST /api/guide`
com URL relativa. Localmente e no Docker quem responde é o `server/index.ts`;
na Vercel quem responde são as functions em `api/` (mesma lógica, mesmo contrato).

1. Na Vercel, importe o repo (preset **Vite** — build e output padrão já funcionam,
   nenhum `vercel.json` necessário).
2. Em **Project → Settings → Environment Variables**, crie (server-only,
   **sem** prefixo `VITE_`):
   - `OPENAI_API_KEY` = sua chave do [Opencode Go](https://opencode.ai/auth)
   - `OPENAI_BASE_URL` = `https://opencode.ai/zen/go/v1` (opcional)
   - `LLM_MODEL` = `mimo-v2.5` (opcional)
3. Se existir qualquer variável `VITE_OPENAI_API_KEY` (ou similar com `VITE_`),
   **apague** — tudo com prefixo `VITE_` vai parar dentro do JS entregue ao browser.
4. Deploy. Teste com `GET /api/health` (`keyConfigured` deve ser `true`).

> Se a chave antiga chegou a ir para o frontend (bundle, `VITE_*` ou histórico do
> git), ela está comprometida: gere uma nova em `https://opencode.ai/auth`,
> atualize a env na Vercel e descarte a antiga.

### Docker

```bash
# O .env é lido em tempo de execução (a key NÃO é baked na imagem)
docker compose up --build
```

Abra [http://localhost:8080](http://localhost:8080) no navegador.

## Scripts

| Comando | Descrição |
|---------|-----------|
| `dev` | Inicia o frontend em desenvolvimento (Vite) |
| `dev:server` | Inicia a API/proxy local (porta 3001) |
| `dev:all` | Inicia frontend + API juntos (um terminal só) |
| `build` | Compila TypeScript e gera build de produção |
| `start` | Serve o build + a API em produção (rode `build` antes) |
| `lint` | Executa ESLint |
| `preview` | Serve o build de produção localmente (só frontend) |

## Estrutura do Projeto

```
api/
├── guide.ts                 # Proxy serverless p/ Vercel (POST /api/guide, streaming)
├── health.ts                # Status p/ Vercel (GET /api/health)
server/
├── index.ts               # API/proxy (POST /api/guide, GET /api/health) + serve dist/ em produção
src/
├── components/
│   ├── ui/                  # Componentes shadcn/ui (Button, Input, Select, Card, etc.)
│   ├── Header.tsx           # Navegação com dropdown "Meus Guias" + toggle de tema
│   ├── SearchBar.tsx        # Input de busca + seletor de idioma + config de geração
│   ├── CodeViewer.tsx       # Renderização de Markdown com copy button + line numbers
│   └── Toc.tsx              # Tabela de conteúdo com highlight da seção ativa
├── pages/
│   ├── Home.tsx             # Página inicial com busca, opções e guias recentes
│   ├── Guide.tsx            # Exibição do guia gerado (progresso, busca, export, related)
│   └── History.tsx          # Histórico de guias cacheados com opção de remover
├── hooks/
│   ├── useGenerateGuide.ts  # Hook de geração com cache e chamada à API interna
│   ├── useProgressTracker.ts# Hook que detecta seções no streaming para progresso
│   └── useTheme.tsx         # Hook de tema claro/escuro com persistência
├── lib/
│   ├── cache.ts             # Utilitário de localStorage
│   ├── languages.ts         # Lista de idiomas suportados
│   ├── openai.ts            # Cliente da API interna (/api/guide) — sem segredos no browser
│   ├── related.ts           # Mapa de tecnologias relacionadas
│   └── utils.ts             # Função cn() (clsx + tailwind-merge)
├── App.tsx                  # Configuração de rotas + ThemeProvider
├── main.tsx                 # Entry point
└── index.css                # Estilos globais (tema dark/light, print)
```

## Licença

MIT
