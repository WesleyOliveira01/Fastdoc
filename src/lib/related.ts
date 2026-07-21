/**
 * Mapa de tecnologias relacionadas para sugestões ao final do guia.
 * Adicione novas entries conforme necessário.
 */
export const RELATED_TECHS: Record<string, string[]> = {
  javascript: ['typescript', 'nodejs', 'react', 'vue', 'css'],
  typescript: ['javascript', 'react', 'angular', 'nodejs', 'nextjs'],
  react: ['typescript', 'nextjs', 'tailwindcss', 'react-native', 'vite'],
  angular: ['typescript', 'react', 'rxjs', 'nodejs'],
  vue: ['typescript', 'react', 'nuxt', 'tailwindcss', 'vite'],
  nodejs: ['javascript', 'typescript', 'express', 'react', 'prisma'],
  python: ['javascript', 'fastapi', 'django', 'react', 'typescript'],
  rust: ['typescript', 'go', 'python', 'wasm'],
  go: ['typescript', 'rust', 'python', 'docker'],
  css: ['tailwindcss', 'javascript', 'react', 'sass'],
  tailwindcss: ['css', 'react', 'nextjs', 'vite'],
  nextjs: ['react', 'typescript', 'tailwindcss', 'nodejs'],
  express: ['nodejs', 'typescript', 'react', 'prisma'],
  docker: ['linux', 'go', 'nodejs', 'kubernetes'],
  git: ['github', 'nodejs', 'docker'],
}

export function getRelatedTechs(slug: string): string[] {
  const slugLower = slug.toLowerCase()
  return RELATED_TECHS[slugLower] || []
}
