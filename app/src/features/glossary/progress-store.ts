import { atom } from 'nanostores'
import { createMMKV } from 'react-native-mmkv'

import { GLOSARIO } from '@/features/glossary/glossary-data'

/**
 * Lessons the user has opened (learning path progress, owner 2026-12-14). Only lesson ids, kept on the phone; nothing
 * is sent anywhere. Unknown ids (a lesson removed in a later version) are dropped on load.
 */
const storage = createMMKV({ id: 'semaforo-aprendizaje' })
const KEY_SEEN = 'aprendizaje:vistas:v1'
const KNOWN = new Set(GLOSARIO.map((g) => g.id))

function load(): string[] {
  const raw = storage.getString(KEY_SEEN)
  if (!raw) return []
  try {
    const list: unknown = JSON.parse(raw)
    return Array.isArray(list) ? list.filter((x): x is string => typeof x === 'string' && KNOWN.has(x)) : []
  } catch {
    return []
  }
}

export const $lessonsSeen = atom<string[]>(load())

export function markLessonSeen(id: string): void {
  const now = $lessonsSeen.get()
  if (!KNOWN.has(id) || now.includes(id)) return
  const next = [...now, id]
  $lessonsSeen.set(next)
  storage.set(KEY_SEEN, JSON.stringify(next))
}

export function resetLessonsSeen(): void {
  $lessonsSeen.set([])
  storage.remove(KEY_SEEN)
  $quizPassed.set([])
  storage.remove(KEY_QUIZ)
}

const KEY_QUIZ = 'aprendizaje:quiz:v1'

function loadQuiz(): number[] {
  const raw = storage.getString(KEY_QUIZ)
  if (!raw) return []
  try {
    const list: unknown = JSON.parse(raw)
    return Array.isArray(list) ? list.filter((x): x is number => x === 1 || x === 2 || x === 3) : []
  } catch {
    return []
  }
}

/** Levels whose «Check yourself» was answered 3 of 3 (kept on the phone only). */
export const $quizPassed = atom<number[]>(loadQuiz())

export function markQuizPassed(nivel: number): void {
  const now = $quizPassed.get()
  if (now.includes(nivel)) return
  const next = [...now, nivel]
  $quizPassed.set(next)
  storage.set(KEY_QUIZ, JSON.stringify(next))
}
