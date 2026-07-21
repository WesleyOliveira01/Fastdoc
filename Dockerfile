# ============================================================
# Stage 1: Build — compila o frontend com Bun
# ============================================================
FROM oven/bun:1.3 AS builder

WORKDIR /app

# Copia apenas os arquivos de dependência primeiro (cache layer)
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

# Copia o resto do código
COPY . .

# ARGs para as VITE_ env vars (passadas via --build-arg ou docker-compose)
ARG VITE_OPENAI_API_KEY
ARG VITE_OPENAI_BASE_URL
ARG VITE_LLM_MODEL

ENV VITE_OPENAI_API_KEY=$VITE_OPENAI_API_KEY
ENV VITE_OPENAI_BASE_URL=$VITE_OPENAI_BASE_URL
ENV VITE_LLM_MODEL=$VITE_LLM_MODEL

# Build de produção
RUN bun run build

# ============================================================
# Stage 2: Servir com Nginx (leve, ~20MB)
# ============================================================
FROM nginx:alpine

# Copia os arquivos estáticos do build
COPY --from=builder /app/dist /usr/share/nginx/html

# Configuração do Nginx para SPA (React Router)
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
