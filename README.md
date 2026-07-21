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
- **Números de linha** — blocos de código numerados
- **Tema claro/escuro** — alternância com persistência em localStorage
- **Highlight da seção ativa** — TOC destaca a seção visível conforme o scroll
- **Sugestão de tecnologias relacionadas** — cards ao final do guia para gerar guias complementares
- **Cache local** — guias salvos no navegador (localStorage)
- **Histórico** — acesso rápido a todos os guias salvos, com opção de remover
- **Provedor LLM configurável** — OpenAI, OpenRouter, Groq ou qualquer API compatível
- **Syntax Highlighting** — código com destaque de sintaxe
- **Responsivo** — funciona em desktop e mobile

## Stack

| Camada | Tecnologia |
|--------|-----------|
| Build | [Vite 8](https://vite.dev) |
| UI | [React 19](https://react.dev) + [TypeScript 6](https://www.typescriptlang.org) |
| Estilização | [Tailwind CSS 4](https://tailwindcss.com) + [shadcn/ui](https://ui.shadcn.com) |
| Ícones | [Lucide](https://lucide.dev) |
| IA | Provider compatível com OpenAI SDK (OpenAI, OpenRouter, Groq, etc.) |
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

Crie um arquivo `.env` na raiz do projeto com as variáveis do seu provedor:

### OpenAI

```env
VITE_OPENAI_API_KEY=sk-proj-sua-chave-aqui
VITE_LLM_MODEL=gpt-4o
```

### OpenRouter

```env
VITE_OPENAI_API_KEY=sk-or-v1-sua-chave
VITE_OPENAI_BASE_URL=https://openrouter.ai/api/v1
VITE_LLM_MODEL=anthropic/claude-sonnet-4
```

### Groq

```env
VITE_OPENAI_API_KEY=gsk_sua-chave
VITE_OPENAI_BASE_URL=https://api.groq.com/openai/v1
VITE_LLM_MODEL=llama3-70b-8192
```

> Qualquer provedor com API compatível com OpenAI SDK funciona. Basta configurar `VITE_OPENAI_BASE_URL` e `VITE_OPENAI_API_KEY`.

## Uso

```bash
# Iniciar servidor de desenvolvimento
bun run dev
# ou
pnpm dev
```

Abra [http://localhost:5173](http://localhost:5173) no navegador.

1. Digite o nome de uma tecnologia (ex: `react`, `rust`, `typescript`)
2. Ajuste profundidade e foco extra (opcional)
3. Selecione o idioma desejado
4. Clique em gerar
5. Durante a geração, acompanhe o progresso por seção
6. Use a busca, copie blocos de código, exporte como MD ou PDF

## Scripts

| Comando | Descrição |
|---------|-----------|
| `dev` / `start` | Inicia servidor de desenvolvimento |
| `build` | Compila TypeScript e gera build de produção |
| `lint` | Executa ESLint |
| `preview` | Serve o build de produção localmente |

## Estrutura do Projeto

```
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
│   ├── useGenerateGuide.ts  # Hook de geração com cache e chamada à IA
│   ├── useProgressTracker.ts# Hook que detecta seções no streaming para progresso
│   └── useTheme.tsx         # Hook de tema claro/escuro com persistência
├── lib/
│   ├── cache.ts             # Utilitário de localStorage
│   ├── languages.ts         # Lista de idiomas suportados
│   ├── openai.ts            # Integração com API compatível com OpenAI SDK
│   ├── related.ts           # Mapa de tecnologias relacionadas
│   ├── webSearch.ts         # Busca de contexto atual (Wikipedia + GitHub)
│   └── utils.ts             # Função cn() (clsx + tailwind-merge)
├── App.tsx                  # Configuração de rotas + ThemeProvider
├── main.tsx                 # Entry point
└── index.css                # Estilos globais (tema dark/light, print)
```

## Licença

MIT
