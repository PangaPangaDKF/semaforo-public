export interface QuizTexto {
  en: string
  es: string
}
export interface Pregunta {
  id: string
  nivel: 1 | 2 | 3
  leccion: string
  q: QuizTexto
  opciones: QuizTexto[]
  correcta: number
  explica: QuizTexto
}
export const QUIZ: Pregunta[]
export function preguntasDe(nivel: 1 | 2 | 3): Pregunta[]
export function puntaje(nivel: 1 | 2 | 3, respuestas: Record<string, number>): { bien: number; total: number }
