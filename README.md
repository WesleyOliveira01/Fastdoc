<p align="center">
  <img src="public/favicon.svg" width="64" height="64" alt="FastDoc AI">
</p>

<h1 align="center">FastDoc AI</h1>

<p align="center">
  Gerador de guias de programação no estilo <em>Learn X in Y Minutes</em>, usando inteligência artificial.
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

FastDoc AI permite que você gere documentação técnica concisa e comentada no formato clássico [Learn X in Y Minutes](https://learnxinyminutes.com). Basta digitar o nome de uma linguagem, framework ou conceito, e a IA produz um guia completo com código comentado, cobrindo do básico ao avançado.

### Funcionalidades

- **Geração com IA** — guias completos no formato de cheatsheet comentado
- **7 idiomas** — Português, English, Español, Français, Deutsch, 日本語, 中文
- **Cache local** — guias já gerados ficam salvos no navegador (localStorage)
- **Histórico** — acesso rápido a todos os guias salvos
- **Syntax Highlighting** — código com destaque de sintaxe (tema escuro)
- **Seletor de idioma** — escolha o idioma da documentação gerada
- **Responsivo** — funciona em desktop e mobile

## Stack

| Camada | Tecnologia |
|--------|-----------|
| Build | [Vite 8](https://vite.dev) |
| UI | [React 19](https://react.dev) + [TypeScript 6](https://www.typescriptlang.org) |
| Estilização | [Tailwind CSS 4](https://tailwindcss.com) + [shadcn/ui](https://ui.shadcn.com) |
| Ícones | [Lucide](https://lucide.dev) |
| IA | [OpenRouter](https://openrouter.ai) (LLM) |
| Roteamento | [React Router](https://reactrouter.com) |
| Markdown | [react-markdown](https://remarkjs.github.io/react-markdown/) + [rehype-highlight](https://github.com/rehypejs/rehype-highlight) |

## Pré-requisitos

- **Node.js** >= 20
- **Bun** >= 1.3 ou **pnpm** >= 11 (npm não é suportado)
- Conta no [OpenRouter](https://openrouter.ai) (gratuita)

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

Crie um arquivo `.env` na raiz do projeto:

```env
# Chave da API do OpenRouter (https://openrouter.ai/keys)
VITE_OPENROUTER_API_KEY=sk-or-v1-sua-chave-aqui

# Modelo LLM (opcional — padrão: deepseek/deepseek-chat:free)
VITE_LLM_MODEL=deepseek/deepseek-chat:free
```

> **Dica:** Comece com o modelo free (`deepseek/deepseek-chat:free`). Para guias mais profundos, experimente `anthropic/claude-sonnet-4` ou `google/gemini-2.5-flash`.

## Uso

```bash
# Iniciar servidor de desenvolvimento
bun run dev
# ou
pnpm dev
```

Abra [http://localhost:5173](http://localhost:5173) no navegador.

1. Digite o nome de uma tecnologia (ex: `angular`, `rust`, `react hooks`)
2. Selecione o idioma desejado
3. Clique em gerar
4. Pronto! O guia é salvo automaticamente no cache local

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
│   ├── ui/              # Componentes shadcn/ui (Button, Input, Select, Card, etc.)
│   ├── Header.tsx       # Navegação com dropdown "Meus Guias"
│   ├── SearchBar.tsx    # Input de busca + seletor de idioma
│   └── CodeViewer.tsx   # Renderização de Markdown com syntax highlighting
├── pages/
│   ├── Home.tsx         # Página inicial com busca e guias recentes
│   ├── Guide.tsx        # Exibição do guia gerado (loading + conteúdo)
│   └── History.tsx      # Histórico de guias cacheados
├── hooks/
│   └── useGenerateGuide.ts  # Hook de geração com cache e chamada à IA
├── lib/
│   ├── cache.ts         # Utilitário de localStorage
│   ├── languages.ts     # Lista de idiomas suportados
│   ├── openrouter.ts    # Integração com a API OpenRouter
│   └── utils.ts         # Função cn() (clsx + tailwind-merge)
├── App.tsx              # Configuração de rotas
├── main.tsx             # Entry point
└── index.css            # Estilos globais + tema shadcn/ui
```

## Licença

MIT
