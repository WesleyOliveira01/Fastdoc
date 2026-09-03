# ============================================================
# Stage 1: Build — compila o frontend com Bun (sem segredos:
# nenhuma API key entra no bundle, então não há ARGs VITE_*)
# ============================================================
FROM oven/bun:1.3 AS builder

WORKDIR /app

# Copia apenas os arquivos de dependência primeiro (cache layer)
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

# Copia o resto do código
COPY . .

# Build de produção
RUN bun run build

# ============================================================
# Stage 2: Runtime — server Bun serve a API + o frontend.
# A API key fica SOMENTE no ambiente do container, nunca no JS.
# ============================================================
FROM oven/bun:1.3 AS runtime

WORKDIR /app

COPY package.json bun.lock ./
RUN bun install --production --frozen-lockfile

COPY --from=builder /app/dist ./dist
COPY server ./server

ENV PORT=80

EXPOSE 80

CMD ["bun", "server/index.ts"]
