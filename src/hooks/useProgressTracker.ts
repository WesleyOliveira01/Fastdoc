import { useState, useEffect } from 'react'

export const PROGRESS_MESSAGES = [
  'Conectando à inteligência artificial...',
  'Preparando introdução e configuração inicial...',
  'Escrevendo fundamentos e sintaxe básica...',
  'Explicando conceitos principais da tecnologia...',
  'Desenvolvendo recursos intermediários...',
  'Projetando padrões de arquitetura e design...',
  'Explorando técnicas e padrões avançados...',
  'Mapeando ecossistema e ferramentas disponíveis...',
  'Compilando boas práticas e armadilhas comuns...',
  'Finalizando e estruturando o guia completo...',
]

/**
 * Extrai o estágio de progresso atual do conteúdo parcial que está sendo
 * gerado pela IA. Detecta os cabeçalhos de seção (///// N. Título /////)
 * para determinar qual marco foi alcançado.
 *
 * @param content Conteúdo parcial já recebido (pode ser null)
 * @returns Estágio atual (0 = conectando, 1-8 = seções, 9 = finalizando)
 */
export function useProgressTracker(content: string | null): number {
  const [stage, setStage] = useState(0)

  useEffect(() => {
    if (!content) {
      setStage(0)
      return
    }

    // Detecta todos os cabeçalhos de seção ///// N. Título /////
    const sectionRegex = /\/\/\/\/\/\s*(\d+)\./g
    const matches = [...content.matchAll(sectionRegex)]

    if (matches.length === 0) {
      // Conteúdo chegando mas ainda sem seções detectadas
      setStage(1)
      return
    }

    // Pega o número da última seção detectada
    const lastSectionNum = Math.max(...matches.map((m) => parseInt(m[1], 10)))
    // Próximo estágio é a seção atual + 1 (ou 9 se já passou da 8)
    setStage(Math.min(lastSectionNum + 1, 9))
  }, [content])

  return stage
}
